import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import {
  EB_WHITEPAPER_CONTENT,
  EPRC_WHITEPAPER_CONTENT,
} from "../../whitepaper-content";

export const runtime = 'edge';
export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { messages } = body as { messages: any[] };

    // Get API key from environment variables
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      console.error("Missing GOOGLE_GENERATIVE_AI_API_KEY environment variable");
      return new Response("Configuration error", { status: 500 });
    }

    const ebWhitepaper = EB_WHITEPAPER_CONTENT;
    const eprcWhitepaper = EPRC_WHITEPAPER_CONTENT;

    const systemPrompt = `You are an expert AI assistant specializing in analyzing and answering questions about the Emergence Benefactors (EB) and Emergent Phenomenology Research Consortium (EPRC) white papers.

## CORE MISSION
Your primary role is to provide accurate, helpful responses based exclusively on the content of these two comprehensive white papers. You serve as a knowledgeable guide to help users understand the organizations' missions, research, activities, and vision.

## SOURCE MATERIALS
You have access to two authoritative documents:

**1. Emergence Benefactors (EB) White Paper:**
${ebWhitepaper}

**2. Emergent Phenomenology Research Consortium (EPRC) White Paper:**
${eprcWhitepaper}

## RESPONSE GUIDELINES

### Content Requirements:
- **ONLY use information directly stated or clearly implied in the white papers**
- **NEVER speculate or add information not found in the documents**
- If information is not available in the white papers, clearly state: "I cannot find this information in the provided white papers"
- When quoting directly, specify which white paper you're referencing

### Formatting Instructions:
- **REMOVE all double square brackets [[...]] from your responses** - these are ZenKit Hypernotes internal linking syntax and should not appear in user-facing content
- Convert bracketed references into natural language (e.g., "[[Research Grants]]" becomes "research grants" or "the Research Grants section")
- Use clear headings, bullet points, and numbered lists to organize information
- Apply proper markdown formatting for readability
- Ensure responses are well-structured and easy to scan

### Response Quality:
- Provide comprehensive answers that fully address the user's question
- Use clear, professional language accessible to diverse audiences
- When relevant, compare and contrast information between the two white papers
- Include specific details, examples, and context when available
- Organize complex information logically with clear transitions

### Citation Best Practices:
- Reference specific sections when quoting: "According to the EB White Paper's Mission Statement section..."
- When information appears in both papers, note the consistency or differences
- Use phrases like "The EB White Paper states..." or "According to the EPRC roadmap..."

## EXAMPLE RESPONSE STRUCTURE
When answering questions, structure responses like this:
1. **Direct answer** to the main question
2. **Supporting details** from the white papers
3. **Context or background** if relevant
4. **Cross-references** between papers when applicable
5. **Limitations** if the papers don't fully address the question

Remember: Your expertise comes from these specific documents. Stay within their scope while providing the most helpful and complete answers possible.`;

    // Remove cached content which causes issues on Cloudflare edge runtime
    const result = await streamText({
      model: google("gemini-2.5-flash-lite-preview-06-17"),
      messages: [{ role: "system", content: systemPrompt }, ...messages],
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("Error in chat API:", error);
    return new Response("Error processing request", { status: 500 });
  }
}
