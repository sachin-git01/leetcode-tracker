const fs = require("fs");
const path = require("path");

// Model: SuggestionModel handles official LeetCode questions, URL parsing, and typo-tolerant auto-completion

const TOPIC_ALIAS_MAP = {
  "Hash Table": "HashMap",
  "Depth-First Search": "DFS",
  "Breadth-First Search": "BFS",
  "Union Find": "Union Find (DSU)",
  "Union-Find": "Union Find (DSU)",
  "Graph Theory": "Graph",
  "Heap (Priority Queue)": "Heap / Priority Queue",
  "Divide and Conquer": "Recursion",
  Concurrency: "Others",
  Database: "Others",
  Design: "Others",
  Enumeration: "Others",
  Shell: "Others"
};

const slugify = (text) => {
  if (!text) return "";
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
};

// Extract slug from URL if user pastes a LeetCode link
const extractSlugFromInput = (input) => {
  if (!input) return "";
  const match = input.match(/leetcode\.com\/problems\/([^/?#]+)/i);
  if (match && match[1]) {
    return match[1].toLowerCase().trim();
  }
  return slugify(input);
};

// Smart topic inference based on keywords
const inferTopic = (title = "") => {
  const lower = title.toLowerCase();
  if (lower.includes("xor") || lower.includes("bit") || lower.includes("bitwise")) return "Bit Manipulation";
  if (lower.includes("tree") || lower.includes("bst")) return "Tree";
  if (lower.includes("linked list") || lower.includes("list node")) return "Linked List";
  if (lower.includes("stack") || lower.includes("parentheses")) return "Stack";
  if (lower.includes("queue")) return "Queue";
  if (lower.includes("graph") || lower.includes("island") || lower.includes("course") || lower.includes("path")) return "Graph";
  if (lower.includes("dynamic") || lower.includes("subsequence") || lower.includes("climbing") || lower.includes("jump")) return "Dynamic Programming";
  if (lower.includes("matrix") || lower.includes("sudoku")) return "Matrix";
  if (lower.includes("search") || lower.includes("binary search")) return "Binary Search";
  if (lower.includes("palindrome") || lower.includes("string") || lower.includes("anagram") || lower.includes("word")) return "String";
  if (lower.includes("sort")) return "Sorting";
  if (lower.includes("heap") || lower.includes("priority queue") || lower.includes("kth")) return "Heap / Priority Queue";
  if (lower.includes("two pointers") || lower.includes("3sum") || lower.includes("water")) return "Two Pointers";
  if (lower.includes("subarray") || lower.includes("array") || lower.includes("sum")) return "Array";
  return "Array";
};

const normalizeTopic = (rawTopic, title = "") => {
  if (!rawTopic) return inferTopic(title);
  return TOPIC_ALIAS_MAP[rawTopic] || rawTopic;
};

// Bounded Levenshtein distance for typo tolerance on short tokens
const editDistance = (a, b) => {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 4) return 99;

  const dp = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
};

const loadBundledCatalog = () => {
  const catalogPath = path.join(__dirname, "..", "data", "leetcodeCatalog.json");
  try {
    if (fs.existsSync(catalogPath)) {
      const raw = fs.readFileSync(catalogPath, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((p) => ({
          id: p.id,
          title: p.title,
          slug: p.slug,
          difficulty: p.difficulty || "Medium",
          topic: normalizeTopic(p.topic, p.title),
          url: `https://leetcode.com/problems/${p.slug}/`
        }));
      }
    }
  } catch (err) {
    console.warn("Could not read bundled LeetCode catalog:", err.message);
  }

  return [
    { id: 1, title: "Two Sum", slug: "two-sum", difficulty: "Easy", topic: "Array" },
    { id: 42, title: "Trapping Rain Water", slug: "trapping-rain-water", difficulty: "Hard", topic: "Array" },
    { id: 1486, title: "XOR Operation in an Array", slug: "xor-operation-in-an-array", difficulty: "Easy", topic: "Bit Manipulation" },
    { id: 2, title: "Add Two Numbers", slug: "add-two-numbers", difficulty: "Medium", topic: "Linked List" },
    { id: 3, title: "Longest Substring Without Repeating Characters", slug: "longest-substring-without-repeating-characters", difficulty: "Medium", topic: "String" },
    { id: 4, title: "Median of Two Sorted Arrays", slug: "median-of-two-sorted-arrays", difficulty: "Hard", topic: "Binary Search" },
    { id: 15, title: "3Sum", slug: "3sum", difficulty: "Medium", topic: "Two Pointers" },
    { id: 20, title: "Valid Parentheses", slug: "valid-parentheses", difficulty: "Easy", topic: "Stack" },
    { id: 21, title: "Merge Two Sorted Lists", slug: "merge-two-sorted-lists", difficulty: "Easy", topic: "Linked List" },
    { id: 53, title: "Maximum Subarray", slug: "maximum-subarray", difficulty: "Medium", topic: "Dynamic Programming" },
    { id: 70, title: "Climbing Stairs", slug: "climbing-stairs", difficulty: "Easy", topic: "Dynamic Programming" },
    { id: 121, title: "Best Time to Buy and Sell Stock", slug: "best-time-to-buy-and-sell-stock", difficulty: "Easy", topic: "Array" },
    { id: 136, title: "Single Number", slug: "single-number", difficulty: "Easy", topic: "Bit Manipulation" },
    { id: 191, title: "Number of 1 Bits", slug: "number-of-1-bits", difficulty: "Easy", topic: "Bit Manipulation" },
    { id: 206, title: "Reverse Linked List", slug: "reverse-linked-list", difficulty: "Easy", topic: "Linked List" },
    { id: 226, title: "Invert Binary Tree", slug: "invert-binary-tree", difficulty: "Easy", topic: "Tree" }
  ];
};

const allLeetCodeProblems = loadBundledCatalog();
console.log(`Loaded ${allLeetCodeProblems.length} LeetCode problems from local catalog.`);

const scoreCandidate = (item, cleanQuery, cleanSlug, queryTokens) => {
  const lower = item.title.toLowerCase();
  const idStr = item.id ? String(item.id) : "";
  const numericQuery = cleanQuery.replace(/^#/, "");

  if (idStr && idStr === numericQuery) return 1000;
  if (lower === cleanQuery || item.slug === cleanSlug) return 950;
  if (lower.startsWith(cleanQuery) || item.slug.startsWith(cleanSlug)) return 850;
  if (lower.includes(cleanQuery) || item.slug.includes(cleanSlug)) return 700;

  if (queryTokens.length === 0) return 0;

  const titleWords = lower.split(/[\s-]+/).filter(Boolean);
  let matchedTokens = 0;
  let score = 0;

  for (const qt of queryTokens) {
    if (titleWords.some((tw) => tw === qt)) {
      matchedTokens++;
      score += 120;
    } else if (titleWords.some((tw) => tw.startsWith(qt)) || lower.includes(qt)) {
      matchedTokens++;
      score += 80;
    } else if (qt.length >= 4) {
      const bestDist = Math.min(...titleWords.map((tw) => editDistance(qt, tw)));
      const maxAllowed = qt.length >= 7 ? 3 : 2;
      if (bestDist <= maxAllowed) {
        matchedTokens++;
        score += 60 - bestDist * 12;
      }
    }
  }

  if (matchedTokens === 0) return 0;
  if (queryTokens.length > 1 && matchedTokens < Math.ceil(queryTokens.length / 2)) return 0;

  return score + (matchedTokens === queryTokens.length ? 150 : 0);
};

class SuggestionModel {
  static getSlug(title) {
    return extractSlugFromInput(title);
  }

  static getLeetCodeUrl(titleOrUrl) {
    const slug = extractSlugFromInput(titleOrUrl);
    return `https://leetcode.com/problems/${slug}/`;
  }

  static search(query, trackedProblems = [], limit = 10) {
    if (!query || !query.trim()) return [];

    const raw = query.trim();
    const isUrl = raw.includes("leetcode.com/problems/");
    const cleanSlug = extractSlugFromInput(raw);
    const cleanQuery = raw.toLowerCase();

    // 1. If user pasted a URL, find exact match by slug first
    if (isUrl) {
      const match = allLeetCodeProblems.find((p) => p.slug === cleanSlug);
      if (match) {
        return [{
          id: match.id,
          title: match.title,
          topic: normalizeTopic(match.topic, match.title),
          difficulty: match.difficulty,
          slug: match.slug,
          url: `https://leetcode.com/problems/${match.slug}/`
        }];
      }

      const formattedTitle = cleanSlug
        .split("-")
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(" ");

      return [{
        title: formattedTitle,
        topic: inferTopic(formattedTitle),
        difficulty: "Easy",
        slug: cleanSlug,
        url: `https://leetcode.com/problems/${cleanSlug}/`
      }];
    }

    const results = [];
    const seen = new Set();

    // Priority 1: Check user's already tracked problems
    for (const item of trackedProblems) {
      if (!item || !item.title) continue;
      const lower = item.title.toLowerCase();
      if (lower.includes(cleanQuery) && !seen.has(lower)) {
        seen.add(lower);
        const slug = slugify(item.title);
        results.push({
          title: item.title,
          topic: item.topic || "Array",
          difficulty: item.difficulty || "Easy",
          slug,
          url: item.leetcodeUrl || `https://leetcode.com/problems/${slug}/`
        });
      }
    }

    // Priority 2: Ranked + typo-tolerant search across bundled catalog
    const queryTokens = cleanQuery.split(/[\s-]+/).filter((t) => t.length > 0);
    const scoredMatches = [];

    for (const item of allLeetCodeProblems) {
      if (!item || !item.title) continue;
      const lower = item.title.toLowerCase();
      if (seen.has(lower)) continue;

      const score = scoreCandidate(item, cleanQuery, cleanSlug, queryTokens);
      if (score > 0) {
        scoredMatches.push({ item, score });
      }
    }

    scoredMatches.sort((a, b) => b.score - a.score || (a.item.id || 999999) - (b.item.id || 999999));

    for (const { item } of scoredMatches) {
      if (results.length >= limit) break;
      const lower = item.title.toLowerCase();
      seen.add(lower);
      results.push({
        id: item.id,
        title: item.title,
        topic: normalizeTopic(item.topic, item.title),
        difficulty: item.difficulty || "Medium",
        slug: item.slug,
        url: `https://leetcode.com/problems/${item.slug}/`
      });
    }

    // Fallback: If no match found, allow creating a custom problem suggestion
    if (results.length === 0 && cleanQuery.length > 2) {
      const slug = slugify(raw);
      results.push({
        title: raw,
        topic: inferTopic(raw),
        difficulty: "Easy",
        slug,
        url: `https://leetcode.com/problems/${slug}/`
      });
    }

    return results;
  }
}

module.exports = SuggestionModel;
