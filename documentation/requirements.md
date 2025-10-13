Project Overview:

The goal is to build a chatbot for the Emergent Phenomenology Research Consortium to help users understand concepts from a hypernotes-based whitepaper and other resources using LLMs and a vector database.

MVP Requirements:
	•	Frontend: Next.js app hosted on Cloudflare.
	•	Backend: Next.js AI SDK to connect with LLMs.
	•	Vector Database: Use Cloudflare’s vector database for storing embeddings.
	•	PDF Processing: Extract text, generate embeddings, and update the vector database. This will be handled locally using Python scripts/Jupyter notebooks.

Future Requirements:
	•	Version Control: Detect document changes and update embeddings.
	•	Link Information: Incorporate links between pages into embeddings.
	•	Content Update Handling: Automate detection and processing of document updates.
	•	Metadata Management: Track versions and changes of documents and embeddings.

Next Steps:
	•	Setup: Configure Cloudflare for hosting and database.
	•	Development: Build the Next.js frontend and backend integration.
	•	Local Processing: Develop scripts/notebooks for PDF processing and embedding updates.