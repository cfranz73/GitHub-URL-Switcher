const CATEGORIES = [
  {
    title: "AI Context, Digests & Documentation",
    tools: [
      { name: "GitIngest", desc: "Plain-text digest (file tree + code) with live token counts for AI prompts.", build: ({ owner, repo }) => `https://gitingest.com/${owner}/${repo}` },
      { name: "GitMCP", desc: "Remote MCP documentation server for VS Code, Claude Desktop, Cursor, Windsurf, or Cline.", build: ({ owner, repo }) => `https://gitmcp.io/${owner}/${repo}` },
      { name: "uithub", desc: "LLM-ready repo context and API. Requires GitHub sign-in.", build: ({ owner, repo }) => `https://uithub.com/${owner}/${repo}` },
      { name: "DeepWiki", desc: "AI wiki with architecture pages, diagrams, Q&A chat, and MCP server. Public repos only.", build: ({ owner, repo }) => `https://deepwiki.com/${owner}/${repo}` },
      { name: "Repomix", desc: "Packages the repository into a single AI-ready text file.", build: ({ owner, repo }) => `https://repomix.com/${owner}/${repo}` },
      { name: "GitReverse", desc: "Generates a \"build this from scratch\" prompt from README and metadata.", build: ({ owner, repo }) => `https://gitreverse.com/${owner}/${repo}` }
    ]
  },
  {
    title: "Diagrams & Visualizations",
    tools: [
      { name: "GitDiagram", desc: "Interactive, clickable architecture diagram from file tree and README.", build: ({ owner, repo }) => `https://gitdiagram.com/${owner}/${repo}` },
      { name: "OSSInsight", desc: "Analytics dashboard for stars, contributors, and activity.", build: ({ owner, repo }) => `https://ossinsight.io/analyze/${owner}/${repo}` }
    ]
  },
  {
    title: "Browser Editors & Cloud IDEs",
    tools: [
      { name: "github.dev", desc: "Official browser VS Code editor (no terminal/compute).", build: ({ owner, repo }) => `https://github.dev/${owner}/${repo}` },
      { name: "GitHub1s", desc: "Fast, read-only VS Code interface in the browser.", build: ({ owner, repo }) => `https://github1s.com/${owner}/${repo}` },
      { name: "vscode.dev", desc: "Opens the repository directly in VS Code for the Web.", build: ({ owner, repo }) => `https://vscode.dev/github/${owner}/${repo}` },
      { name: "StackBlitz", desc: "Runnable browser dev environment with terminal/compute.", build: ({ owner, repo }) => `https://stackblitz.com/github/${owner}/${repo}` },
      { name: "CodeSandbox", desc: "Interactive browser sandbox for running and previewing web projects.", build: ({ owner, repo }) => `https://codesandbox.io/s/github/${owner}/${repo}` },
      { name: "Gitpod", desc: "Cloud development container with terminal and build tools.", build: ({ owner, repo }) => `https://gitpod.io/#https://github.com/${owner}/${repo}` },
      { name: "GitHub Codespaces", desc: "Official GitHub cloud dev machine with full terminal and container.", build: ({ owner, repo }) => `https://codespaces.new/${owner}/${repo}` }
    ]
  },
  {
    title: "History & Other Utilities",
    tools: [
      { name: "GitHistory", desc: "Animates a file's full commit history inside a /blob/ URL.", build: ({ url }) => url.replace("://github.com/", "://github.githistory.xyz/") },
      { name: "GitPodcast", desc: "Converts the repository into an audio podcast summary.", build: ({ owner, repo }) => `https://gitpodcast.com/${owner}/${repo}` }
    ]
  },
  {
    title: "Official GitHub Shortcuts & Suffixes",
    tools: [
      { name: ".diff", desc: "Shows a raw plain-text diff for a PR or commit URL.", build: ({ url }) => `${url.split(/[?#]/)[0]}.diff` },
      { name: ".patch", desc: "Shows a raw patch for a PR or commit URL.", build: ({ url }) => `${url.split(/[?#]/)[0]}.patch` },
      { name: "?w=1", desc: "Hides whitespace/reindentation noise in a diff.", build: ({ url }) => `${url.split(/[?#]/)[0]}?w=1` },
      { name: ".keys", desc: "Shows the user's public SSH keys.", build: ({ owner }) => `https://github.com/${owner}.keys` },
      { name: ".gpg", desc: "Shows the user's public GPG keys.", build: ({ owner }) => `https://github.com/${owner}.gpg` }
    ]
  }
];

function parseGitHub(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.hostname !== "github.com") return null;
    const parts = u.pathname.split("/").filter(Boolean);
    if (parts.length < 2) return null;
    return { owner: parts[0], repo: parts[1], url: rawUrl };
  } catch {
    return null;
  }
}

async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const meta = document.getElementById("meta");
  const list = document.getElementById("list");
  const status = document.getElementById("status");

  const parsed = tab?.url ? parseGitHub(tab.url) : null;
  if (!parsed) {
    meta.textContent = "Current tab is not a github.com/<user>/<repo> URL.";
    return;
  }

  meta.textContent = `${parsed.owner}/${parsed.repo}`;

  for (const cat of CATEGORIES) {
    const h2 = document.createElement("h2");
    h2.textContent = cat.title;
    list.appendChild(h2);

    for (const tool of cat.tools) {
      const target = tool.build(parsed);
      const item = document.createElement("div");
      item.className = "item";

      const openBtn = document.createElement("button");
      openBtn.className = "open";
      openBtn.title = target;
      openBtn.onclick = () => chrome.tabs.create({ url: target });

      const name = document.createElement("span");
      name.className = "name";
      name.textContent = tool.name;

      const desc = document.createElement("span");
      desc.className = "desc";
      desc.textContent = tool.desc;

      openBtn.append(name, desc);

      const copyBtn = document.createElement("button");
      copyBtn.className = "copy";
      copyBtn.textContent = "Copy";
      copyBtn.onclick = async () => {
        await navigator.clipboard.writeText(target);
        status.textContent = `Copied: ${target}`;
      };

      item.append(openBtn, copyBtn);
      list.appendChild(item);
    }
  }
}

init();
