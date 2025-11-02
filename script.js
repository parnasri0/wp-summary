// ===== FILE UPLOAD HANDLING =====
const fileInput = document.getElementById('fileInput');
const fileInfo = document.getElementById('fileInfo');
const statusMessage = document.getElementById('statusMessage');
const outputDiv = document.getElementById('output');

let uploadedFile = null;

fileInput.addEventListener('change', handleFile);

function handleFile(e) {
  uploadedFile = e.target.files[0];
  if (!uploadedFile) return;

  fileInfo.innerHTML = `<b>${uploadedFile.name}</b> — ${(uploadedFile.size / 1024).toFixed(1)} KB`;
  statusMessage.textContent = "✅ Loaded messages from file.";
  statusMessage.className = "status-message success";
}

// ===== CHAT SUMMARIZATION FUNCTION =====
async function summarizeChat() {
  if (!uploadedFile) {
    alert("Please upload a chat file first!");
    return;
  }

  const text = await uploadedFile.text();
  outputDiv.innerHTML = "<p>⏳ Generating summary... please wait.</p>";

  const apiKey = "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"; // ⚠️ Replace with your actual key

  const prompt = `
Summarize this WhatsApp group chat clearly.

Use this format:

**📋 Main Topics:**
- key point 1
- key point 2

**👥 By Participants:**
- Name: 1–3 short bullet points
- Name: ...

**🧩 Decisions / Actions:**
- ...

Messages:
${text}
`;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [{ role: "user", content: prompt }]
      })
    });

    const data = await response.json();
    const summary = data.choices?.[0]?.message?.content || "No summary found.";

    // ==== Format Markdown to HTML ====
    const formatted = summary
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/- (.*?)(\n|$)/g, "<li>$1</li>")
      .replace(/\n\n/g, "</ul><ul>")
      .replace(/\n/g, "<br>");

    outputDiv.innerHTML = `
      <h3>🧠 Chat Summary</h3>
      <div><ul>${formatted}</ul></div>
    `;
  } catch (error) {
    console.error(error);
    outputDiv.innerHTML = "<p>❌ Error generating summary.</p>";
  }
}
