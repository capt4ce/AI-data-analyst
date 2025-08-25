// tsconfig: "module": "esnext", "target": "es2020", "moduleResolution": "node"
// npm i openai

import OpenAI from "openai";
import fs from "node:fs";
import path from "node:path";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

async function analyzeCsv(csvPath: string) {
  // 1) Upload the CSV so tools can access it
  //    Use a file purpose compatible with tool access (Assistants/Responses docs).
  //    (In Assistants/Responses, files attached to tools are referenced by file_id.)
  const file = await client.files.create({
    file: fs.createReadStream(csvPath),
    purpose: "assistants",
  }); //  [oai_citation:1‡OpenAI Platform](https://platform.openai.com/docs/api-reference/files/upload?utm_source=chatgpt.com)

  // 2) Ask the model to analyze it with Code Interpreter
  //    We attach the uploaded file to the code_interpreter tool via tool_resources.
  const res = await client.responses.create({
    model: "gpt-4o-mini", // any model that supports code_interpreter
    input: [
      {
        role: "user",
        content:
          "Load the CSV and perform quick EDA: show dtypes, missing values per column, " +
          "basic numeric summary stats, and produce a PNG bar chart of counts for the most 'categorical-looking' column. " +
          "If dates exist, parse them and show a monthly count plot.",
      },
    ],
    tools: [{ type: "code_interpreter" }],
    tool_resources: {
      code_interpreter: { file_ids: [file.id] },
    },
  }); //  [oai_citation:2‡OpenAI Platform](https://platform.openai.com/docs/api-reference/responses/create?utm_source=chatgpt.com)

  // 3) Read the text answer, and download any generated files (images/CSVs)
  let textOutput = "";
  const generatedFileIds: string[] = [];

  // The Responses API returns a structured output that can include tool outputs and files
  // produced by the code interpreter. Iterate to collect them.
  for (const item of (res as any).output ?? []) {
    if (item.type === "message") {
      for (const c of item.content ?? []) {
        if (c.type === "output_text") textOutput += c.text + "\n";
      }
    }
    if (item.type === "tool_output" && item.name === "code_interpreter") {
      for (const out of item.outputs ?? []) {
        if (out.type === "image" || out.type === "file") {
          if (out.file_id) generatedFileIds.push(out.file_id);
        }
      }
    }
  } //  [oai_citation:3‡OpenAI Platform](https://platform.openai.com/docs/api-reference/responses/create?utm_source=chatgpt.com)

  console.log("=== Analysis Text ===\n" + textOutput.trim());

  // Download any generated files
  if (generatedFileIds.length) {
    const outDir = path.resolve("ci_outputs");
    fs.mkdirSync(outDir, { recursive: true });

    for (const fid of generatedFileIds) {
      const content = await client.files.content(fid); // stream-like response
      const disp = content.headers.get("content-disposition") || "";
      // Try to preserve filename if provided; fallback to fid
      const match = /filename="([^"]+)"/.exec(disp);
      const filename = match?.[1] || `${fid}.bin`;
      const outPath = path.join(outDir, filename);
      const buf = Buffer.from(await content.arrayBuffer());
      fs.writeFileSync(outPath, buf);
      console.log("Saved:", outPath);
    }
  } //  [oai_citation:4‡OpenAI Platform](https://platform.openai.com/docs/api-reference/files/upload?utm_source=chatgpt.com)
}

// Example usage:
analyzeCsv("./data/mydata.csv").catch((e) => {
  console.error(e);
  process.exit(1);
});
