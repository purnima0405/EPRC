import os
import re
from datetime import datetime
from concurrent.futures import ThreadPoolExecutor
from tenacity import retry, stop_after_attempt, wait_exponential
import spacy
from langchain.text_splitter import MarkdownHeaderTextSplitter, RecursiveCharacterTextSplitter
from langdetect import detect
import cloudflare_vectorize
import git

# Initialize NLP pipeline
nlp = spacy.load("en_core_web_sm")

class EnhancedChunkProcessor:
    def __init__(self):
        self.CHUNK_SIZE = 512
        self.CHUNK_OVERLAP = 128
        self.MAX_METADATA_LENGTH = 512
        self.QNA_MAPPING = {
            "grant_application": ["apply", "application", "submission"],
            "eligibility": ["eligible", "qualify", "requirements"],
            "funding": ["funding", "budget", "costs"],
            "technical": ["technical", "implementation", "integration"]
        }
        
        self.splitter = MarkdownHeaderTextSplitter(
            headers_to_split_on=[
                ("#", "Header 1"),
                ("##", "Header 2"), 
                ("###", "Header 3")
            ]
        )
        
        self.fallback_splitter = RecursiveCharacterTextSplitter(
            chunk_size=self.CHUNK_SIZE,
            chunk_overlap=self.CHUNK_OVERLAP,
            length_function=lambda x: len(x.split())
        )

    def process_file(self, file_path):
        """Process a file with version control and semantic enrichment"""
        try:
            repo = git.Repo(search_parent_directories=True)
            commit = repo.head.commit.hexsha
            last_modified = datetime.fromtimestamp(os.path.getmtime(file_path))
        except:
            commit = "no_version_control"
            last_modified = datetime.now()

        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()

        # Version metadata
        version_meta = {
            "git_commit": commit,
            "last_modified": last_modified.isoformat(),
            "version_type": self.determine_version_type(file_path, last_modified)
        }

        # Context-aware chunking with overlap preservation
        chunks = self.chunk_with_context_preservation(content)
        
        # Enrich chunks
        for chunk in chunks:
            self.enrich_chunk(chunk, file_path, version_meta)
        
        return chunks

    def chunk_with_context_preservation(self, content):
        """Hierarchical chunking with context overlap"""
        try:
            header_chunks = self.splitter.split_text(content)
            final_chunks = []
            
            # Add overlapping context between header sections
            for i in range(len(header_chunks)):
                if i > 0:
                    prev_content = header_chunks[i-1].page_content
                    overlap = self.fallback_splitter.split_text(prev_content)[-1]
                    header_chunks[i].page_content = overlap + header_chunks[i].page_content
                
                final_chunks.extend(
                    self.fallback_splitter.split_text(header_chunks[i].page_content)
                )
                
            return final_chunks
            
        except Exception as e:
            return self.fallback_splitter.split_text(content)

    def enrich_chunk(self, chunk, file_path, version_meta):
        """Add semantic metadata and Q&A mapping"""
        text = chunk.page_content
        
        # Language detection
        try:
            lang = detect(text)
        except:
            lang = "en"
        
        # NLP processing
        doc = nlp(text)
        entities = [(ent.text, ent.label_) for ent in doc.ents]
        keywords = [chunk.text for chunk in doc.noun_chunks]
        
        # Semantic tagging
        tags = self.generate_semantic_tags(text)
        qna_labels = self.detect_qna_intent(text)
        
        # Add metadata
        chunk.metadata.update({
            "source": file_path,
            "language": lang,
            "entities": entities[:5],
            "keywords": keywords[:5],
            "semantic_tags": tags,
            "qna_labels": qna_labels,
            "version": version_meta,
            "token_count": len(text.split()),
            "processed_at": datetime.now().isoformat()
        })

    def generate_semantic_tags(self, text):
        """Generate domain-specific tags"""
        tags = []
        text_lower = text.lower()
        
        # Domain-specific rules
        if any(x in text_lower for x in ["grant", "funding"]):
            tags.append("funding")
        if "emergence" in text_lower:
            tags.append("core_concept")
        if "clinical" in text_lower:
            tags.append("clinical_relevance")
            
        # Add NLP-based tags
        doc = nlp(text)
        tags += [ent.label_ for ent in doc.ents if ent.label_ in ["ORG", "LAW", "DATE"]]
        
        return list(set(tags))[:3]

    def detect_qna_intent(self, text):
        """Map content to Q&A categories"""
        text_lower = text.lower()
        matches = []
        
        for intent, keywords in self.QNA_MAPPING.items():
            if any(kw in text_lower for kw in keywords):
                matches.append(intent)
                
        return matches

    def determine_version_type(self, file_path, last_modified):
        """Classify content versioning"""
        if "Copy" in file_path:
            return "historical"
        if (datetime.now() - last_modified).days < 30:
            return "current"
        return "legacy"


class CloudflareVectorManager:
    def __init__(self, account_id, api_key):
        self.client = cloudflare_vectorize.Client(
            account_id=account_id,
            api_key=api_key
        )
    
    @retry(stop=stop_after_attempt(3), wait=wait_exponential(multiplier=1, min=2, max=10))
    def upload_chunk(self, chunk):
        """Enhanced upload with version awareness"""
        vector_data = {
            "text": chunk.page_content,
            "metadata": {
                **chunk.metadata,
                "entities": [f"{ent[0]}:{ent[1]}" for ent in chunk.metadata["entities"]],
                "version": chunk.metadata["version"]["version_type"]
            }
        }
        
        return self.client.embeddings.create(**vector_data)


def main():
    processor = EnhancedChunkProcessor()
    cf_manager = CloudflareVectorManager(
        os.getenv("CF_ACCOUNT_ID"),
        os.getenv("CF_API_KEY")
    )

    with ThreadPoolExecutor(max_workers=8) as executor:
        for root, _, files in os.walk("../EB_White_Paper"):
            for file in files:
                if file.endswith(".md"):
                    file_path = os.path.join(root, file)
                    chunks = processor.process_file(file_path)
                    
                    # Batch upload with parallel processing
                    futures = [
                        executor.submit(cf_manager.upload_chunk, chunk)
                        for chunk in chunks
                    ]
                    
                    # Track results
                    for future in futures:
                        try:
                            result = future.result()
                            print(f"Uploaded chunk {result['id']}")
                        except Exception as e:
                            print(f"Failed upload: {str(e)}")


if __name__ == "__main__":
    main()