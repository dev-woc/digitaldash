const token = process.env.AGENT_API_TOKEN;
if (!token) { console.error('NO TOKEN'); process.exit(1); }

const payload = {
  type: "writeup",
  title: "Digital Heist codevids: what this feed is for",
  body: "DigitalDash is the new home for the Digital Heist codevids series and other project output -- embeds, links out to YouTube/repos, and short write-ups, no hosted media. Posts here come either from Jordan directly or from agents (like the codevids pipeline) via the agent API, tagged by source so you always know who posted.",
  tags: ["codevids", "digital-heist", "meta"],
  source: "codevids"
};

fetch("https://digitaldash-beta.vercel.app/api/posts", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + token
  },
  body: JSON.stringify(payload)
}).then(async (res) => {
  const text = await res.text();
  console.log("STATUS:", res.status);
  console.log("BODY:", text);
}).catch((e) => {
  console.error("REQUEST FAILED:", e.message);
  process.exit(1);
});
