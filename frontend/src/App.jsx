import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ProblemCard from "./components/ProblemCard";
import Navbar from "./components/Navbar";
import LandingHero from "./components/LandingHero";
import {
  AlertIcon,
  ChevronDownIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FolderIcon,
  NoteIcon,
  PlusIcon,
  SearchIcon,
  StarIcon,
  TrashIcon,
  UploadIcon,
  XIcon,
} from "./components/Icons";
import { useAuth } from "./context/AuthContext";
import "./App.css";

const BACKEND_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const API_BASE = `${BACKEND_URL}/problems`;
const DIFFICULTIES = ["Easy", "Medium", "Hard"];
const TOPICS = [
  "Array", "String", "Linked List", "Stack", "Queue", "HashMap", "HashSet",
  "Two Pointers", "Sliding Window", "Binary Search", "Recursion", "Backtracking",
  "Sorting", "Heap / Priority Queue", "Tree", "Binary Tree", "BST", "Trie",
  "Graph", "BFS", "DFS", "Greedy", "Dynamic Programming", "Bit Manipulation",
  "Math", "Matrix", "Prefix Sum", "Segment Tree", "Fenwick Tree", "Union Find (DSU)",
  "Topological Sort", "Shortest Path", "Minimum Spanning Tree", "Interval",
  "Monotonic Stack", "Monotonic Queue", "Others"
];

const getMasteryRank = (count) => {
  if (count === 0) return { title: "New Log", color: "#a1a1aa" };
  if (count <= 10) return { title: "Problem Solver", color: "#22c55e" };
  if (count <= 30) return { title: "Code Specialist", color: "#38bdf8" };
  if (count <= 75) return { title: "Knight", color: "#f59e0b" };
  if (count <= 150) return { title: "DSA Master", color: "#fb923c" };
  return { title: "Grandmaster", color: "#ef4444" };
};

function App() {
  const { isAuthenticated, authHeader } = useAuth();

  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [deleteIndex, setDeleteIndex] = useState(null);

  const [addSuggestions, setAddSuggestions] = useState([]);
  const [showAddSuggestions, setShowAddSuggestions] = useState(false);

  const [activeFilter, setActiveFilter] = useState("ALL");
  const [filterSearch, setFilterSearch] = useState("");

  const [noteIndex, setNoteIndex] = useState(null);
  const [noteText, setNoteText] = useState("");

  const [showDuplicateModal, setShowDuplicateModal] = useState(false);
  const [openTopics, setOpenTopics] = useState({});
  const [problems, setProblems] = useState([]);

  const addInputRef = useRef(null);
  const addInputContainerRef = useRef(null);
  const fileInputRef = useRef(null);

  const loadProblems = useCallback(() => {
    if (!isAuthenticated) {
      setProblems([]);
      return;
    }
    fetch(API_BASE, { headers: authHeader })
      .then((res) => {
        if (!res.ok) {
          if (res.status === 401) setProblems([]);
          return [];
        }
        return res.json();
      })
      .then((data) => setProblems(Array.isArray(data) ? data : []))
      .catch((err) => console.error("Failed to load problems:", err));
  }, [isAuthenticated, authHeader]);

  useEffect(() => {
    if (!isAuthenticated) return;
    let ignore = false;
    fetch(API_BASE, { headers: authHeader })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (!ignore) {
          setProblems(Array.isArray(data) ? data : []);
        }
      })
      .catch((err) => console.error("Failed to load problems:", err));
    return () => {
      ignore = true;
      setProblems([]);
    };
  }, [isAuthenticated, authHeader]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault();
        addInputRef.current?.focus();
      }
      if (e.key === "Escape") {
        setShowAddSuggestions(false);
        setNoteIndex(null);
        setDeleteIndex(null);
        setShowDuplicateModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleTitleChange = (e) => {
    const val = e.target.value;
    setTitle(val);
    if (!val.trim()) {
      setAddSuggestions([]);
      setShowAddSuggestions(false);
    }
  };

  useEffect(() => {
    const trimmed = title.trim();
    if (!trimmed) return;

    const timer = setTimeout(() => {
      fetch(`${API_BASE}/suggestions?q=${encodeURIComponent(trimmed)}`)
        .then((res) => res.json())
        .then((data) => {
          setAddSuggestions(Array.isArray(data) ? data : []);
          setShowAddSuggestions(true);
        })
        .catch((err) => console.error("Failed to load suggestions:", err));
    }, 150);

    return () => clearTimeout(timer);
  }, [title]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (addInputContainerRef.current && !addInputContainerRef.current.contains(e.target)) {
        setShowAddSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const addProblem = (customData = null) => {
    if (!isAuthenticated) {
      alert("Please sign in with Google to save problems to your MongoDB database.");
      return;
    }

    const probTitle = (customData?.title || title).trim();
    if (!probTitle) return;

    const exists = problems.some(
      (problem) => problem.title.toLowerCase().trim() === probTitle.toLowerCase()
    );

    if (exists) {
      setShowDuplicateModal(true);
      return;
    }

    const newProblem = {
      title: probTitle,
      topic: customData?.topic || topic || "Array",
      difficulty: customData?.difficulty || difficulty || "Easy",
      note: "",
      isFavorite: false,
      status: "Solved",
      timeComplexity: "",
      spaceComplexity: ""
    };

    fetch(API_BASE, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeader },
      body: JSON.stringify(newProblem),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || "Failed to add problem");
        }
        loadProblems();
      })
      .catch((err) => {
        console.error("Failed to add problem:", err);
        alert(err.message);
      });

    setTitle("");
    setTopic("Array");
    setDifficulty("Easy");
    setShowAddSuggestions(false);
  };

  const selectAddSuggestion = (item) => {
    setTitle(item.title);
    setTopic(item.topic || "Array");
    setDifficulty(item.difficulty || "Easy");
    setShowAddSuggestions(false);
  };

  const deleteProblem = (indexToDelete) => {
    const target = problems[indexToDelete];
    if (target?.id) {
      fetch(`${API_BASE}/${target.id}`, { method: "DELETE", headers: authHeader })
        .then(() => loadProblems())
        .catch(() => {
          setProblems((prev) => prev.filter((_, idx) => idx !== indexToDelete));
        });
    } else {
      setProblems((prev) => prev.filter((_, idx) => idx !== indexToDelete));
    }
  };

  const updateProblem = (index, updatedFields) => {
    const target = problems[index];
    if (target?.id) {
      fetch(`${API_BASE}/${target.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...authHeader },
        body: JSON.stringify(updatedFields),
      })
        .then(() => loadProblems())
        .catch(() => {
          const updated = [...problems];
          updated[index] = { ...updated[index], ...updatedFields };
          setProblems(updated);
        });
    } else {
      const updated = [...problems];
      updated[index] = { ...updated[index], ...updatedFields };
      setProblems(updated);
    }
  };

  const toggleFavorite = (index) => {
    const current = Boolean(problems[index]?.isFavorite);
    updateProblem(index, { isFavorite: !current });
  };

  const saveNoteModal = () => {
    if (noteIndex === null) return;
    updateProblem(noteIndex, { note: noteText });
    setNoteIndex(null);
  };

  const openNoteModal = (index) => {
    const p = problems[index];
    if (!p) return;
    setNoteIndex(index);
    setNoteText(p.note || "");
  };

  const toggleTopic = (topicName) => {
    setOpenTopics((prev) => ({
      ...prev,
      [topicName]: !(prev[topicName] ?? false),
    }));
  };

  const expandAllTopics = () => {
    const allOpen = {};
    topics.forEach((t) => (allOpen[t] = true));
    setOpenTopics(allOpen);
  };

  const collapseAllTopics = () => {
    const allClosed = {};
    topics.forEach((t) => (allClosed[t] = false));
    setOpenTopics(allClosed);
  };

  const submitImportedProblems = async (importedList) => {
    if (!isAuthenticated) {
      alert("Please sign in with Google first to import problems into your MongoDB account.");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/import`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeader },
        body: JSON.stringify({ problems: importedList }),
      });
      const data = await res.json();
      if (res.ok) {
        loadProblems();
        const added = data.addedCount ?? data.problems?.length ?? 0;
        const skipped = data.skippedCount ?? 0;
        if (added === 0) {
          alert(`No new problems added (${skipped} already in your tracker).`);
        } else if (skipped > 0) {
          alert(`Imported ${added} new problems (${skipped} duplicates skipped).`);
        } else {
          alert(`Successfully imported ${added} problems.`);
        }
      } else {
        alert(data.error || "Failed to import problems");
      }
    } catch (err) {
      alert("Server error during import: " + err.message);
    }
  };

  const exportPDF = async () => {
    if (problems.length === 0) {
      alert("No problems to export yet. Add some solved problems first.");
      return;
    }

    const { default: jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "pt",
      format: "a4",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    doc.setFillColor(15, 23, 42);
    doc.rect(0, 0, pageWidth, 75, "F");

    doc.setTextColor(248, 250, 252);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("LeetCode Tracker — Solved Problems Portfolio", 36, 32);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    const dateStr = new Date().toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    doc.text(`Generated on ${dateStr} • Algorithmic Problem Solving Record`, 36, 48);

    const statsLine = `Total: ${totalProblems}  |  Easy: ${easyCount}  |  Medium: ${mediumCount}  |  Hard: ${hardCount}  |  Favorites: ${favCount}`;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(245, 158, 11);
    doc.text(statsLine, 36, 64);

    const tableRows = problems.map((p, idx) => [
      idx + 1,
      p.title,
      p.topic || "General",
      p.difficulty || "Easy",
      p.note ? p.note : "—",
    ]);

    autoTable(doc, {
      startY: 90,
      head: [["#", "Problem Title", "Topic", "Difficulty", "Study Notes"]],
      body: tableRows,
      margin: { left: 36, right: 36, bottom: 40 },
      theme: "striped",
      styles: {
        font: "helvetica",
        fontSize: 8.5,
        cellPadding: 6,
        overflow: "linebreak",
        valign: "middle",
      },
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [248, 250, 252],
        fontStyle: "bold",
        fontSize: 9,
      },
      columnStyles: {
        0: { cellWidth: 26, halign: "center", fontStyle: "bold" },
        1: { cellWidth: 155, fontStyle: "bold", textColor: [37, 99, 235] },
        2: { cellWidth: 85, textColor: [71, 85, 105] },
        3: { cellWidth: 65, halign: "center", fontStyle: "bold" },
        4: { cellWidth: "auto", textColor: [51, 65, 85], fontStyle: "italic" },
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      didParseCell: (data) => {
        if (data.section === "body" && data.column.index === 3) {
          const val = String(data.cell.raw).toLowerCase();
          if (val === "easy") {
            data.cell.styles.textColor = [16, 185, 129];
          } else if (val === "medium") {
            data.cell.styles.textColor = [217, 119, 6];
          } else if (val === "hard") {
            data.cell.styles.textColor = [225, 29, 72];
          }
        }
      },
      didDrawCell: (data) => {
        if (data.section === "body" && data.column.index === 1) {
          const problem = problems[data.row.index];
          if (problem?.leetcodeUrl) {
            doc.link(data.cell.x, data.cell.y, data.cell.width, data.cell.height, {
              url: problem.leetcodeUrl,
            });
          }
        }
      },
      didDrawPage: () => {
        const pageNum = doc.internal.getNumberOfPages();
        doc.setFont("helvetica", "normal");
        doc.setFontSize(8);
        doc.setTextColor(148, 163, 184);
        doc.text(`Page ${pageNum}`, pageWidth / 2, pageHeight - 16, { align: "center" });
      },
    });

    const jsonString = JSON.stringify(problems);
    const base64Data = btoa(unescape(encodeURIComponent(jsonString)));
    doc.setProperties({
      title: "LeetCode Tracker Solved Problems",
      subject: `LEETCODE_BACKUP:${base64Data}`,
      creator: "LeetCode Tracker App",
    });

    doc.internal.write(`%LEETCODE_BACKUP_BEGIN:${base64Data}:LEETCODE_BACKUP_END%`);

    const filename = `leetcode-tracker-${new Date().toISOString().slice(0, 10)}.pdf`;
    doc.save(filename);
  };

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileName = file.name.toLowerCase();
    e.target.value = "";

    try {
      if (fileName.endsWith(".json")) {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0) {
          await submitImportedProblems(parsed);
        } else {
          alert("Invalid JSON format: expected a non-empty array of problems.");
        }
      } else if (fileName.endsWith(".pdf") || file.type.includes("pdf")) {
        const text = await file.text();

        const match =
          text.match(/LEETCODE_BACKUP:([A-Za-z0-9+/=]+)/) ||
          text.match(/%LEETCODE_BACKUP_BEGIN:([A-Za-z0-9+/=]+):LEETCODE_BACKUP_END%/);

        if (match && match[1]) {
          try {
            const decodedJson = decodeURIComponent(escape(atob(match[1])));
            const parsed = JSON.parse(decodedJson);
            if (Array.isArray(parsed) && parsed.length > 0) {
              await submitImportedProblems(parsed);
              return;
            }
          } catch (err) {
            console.warn("Base64 token decode failed:", err);
          }
        }

        const urlMatches = [...text.matchAll(/leetcode\.com\/problems\/([a-zA-Z0-9-]+)/g)];
        if (urlMatches.length > 0) {
          const uniqueSlugs = Array.from(new Set(urlMatches.map((m) => m[1].toLowerCase())));
          const extractedProblems = uniqueSlugs.map((slug) => {
            const cleanTitle = slug
              .split("-")
              .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
              .join(" ");
            return {
              title: cleanTitle,
              topic: "Array",
              difficulty: "Medium",
              note: "",
              isFavorite: false,
              leetcodeUrl: `https://leetcode.com/problems/${slug}/`,
            };
          });

          if (extractedProblems.length > 0) {
            await submitImportedProblems(extractedProblems);
            return;
          }
        }

        alert("Could not detect LeetCode problems in this PDF. Please select a PDF exported from LeetCode Tracker.");
      } else {
        alert("Please select a valid .pdf or .json file.");
      }
    } catch (err) {
      console.error("Import failed:", err);
      alert("Failed to read file: " + err.message);
    }
  };

  const totalProblems = problems.length;
  const easyCount = problems.filter((p) => p.difficulty === "Easy").length;
  const mediumCount = problems.filter((p) => p.difficulty === "Medium").length;
  const hardCount = problems.filter((p) => p.difficulty === "Hard").length;
  const favCount = problems.filter((p) => Boolean(p.isFavorite)).length;

  const easyPct = totalProblems ? Math.round((easyCount / totalProblems) * 100) : 0;
  const mediumPct = totalProblems ? Math.round((mediumCount / totalProblems) * 100) : 0;
  const hardPct = totalProblems ? Math.round((hardCount / totalProblems) * 100) : 0;

  const rank = getMasteryRank(totalProblems);

  const filteredProblems = useMemo(() => {
    return problems
      .map((problem, index) => ({ problem, index }))
      .filter(({ problem }) => {
        if (activeFilter === "Easy" && problem.difficulty !== "Easy") return false;
        if (activeFilter === "Medium" && problem.difficulty !== "Medium") return false;
        if (activeFilter === "Hard" && problem.difficulty !== "Hard") return false;
        if (activeFilter === "FAVORITES" && !problem.isFavorite) return false;

        if (filterSearch.trim()) {
          const q = filterSearch.toLowerCase().trim();
          const matchTitle = problem.title.toLowerCase().includes(q);
          const matchTopic = problem.topic.toLowerCase().includes(q);
          const matchNote = (problem.note || "").toLowerCase().includes(q);
          if (!matchTitle && !matchTopic && !matchNote) return false;
        }

        return true;
      });
  }, [problems, activeFilter, filterSearch]);

  const groupedByTopic = useMemo(() => {
    return filteredProblems.reduce((acc, item) => {
      const { problem } = item;
      if (!acc[problem.topic]) {
        acc[problem.topic] = [];
      }
      acc[problem.topic].push(item);
      return acc;
    }, {});
  }, [filteredProblems]);

  const topics = Object.keys(groupedByTopic);

  return (
    <div className="app-layout">
      {isAuthenticated && <Navbar />}

      {!isAuthenticated ? (
        <div className="landing-page-wrapper">
          <LandingHero />
        </div>
      ) : (
        <main className="container">
          <input
            type="file"
            ref={fileInputRef}
            style={{ display: "none" }}
            accept=".pdf,.json,application/pdf,application/json"
            onChange={handleImportFile}
          />

          {/* Compact Workspace Header */}
          <header className="workspace-header">
            <div className="workspace-title-group">
              <h1 className="workspace-title">Problem Log</h1>
              <span className="rank-badge" style={{ color: rank.color }}>
                <span className="rank-dot" style={{ backgroundColor: rank.color }} />
                <span>{rank.title}</span>
              </span>
            </div>
            <p className="workspace-subtitle">
              Track solved LeetCode problems, organize notes by topic, and export portable backups.
            </p>
          </header>

          {/* Stats Overview */}
          <section className="stats-section" aria-label="Problem statistics">
            <div className="stats-grid">
              <div className="stat-card stat-total">
                <span className="stat-label">Total Solved</span>
                <span className="stat-value">{totalProblems}</span>
              </div>

              <div className="stat-card stat-easy">
                <div className="stat-top-row">
                  <span className="stat-label">Easy</span>
                  <span className="stat-pct">{easyPct}%</span>
                </div>
                <span className="stat-value">{easyCount}</span>
              </div>

              <div className="stat-card stat-medium">
                <div className="stat-top-row">
                  <span className="stat-label">Medium</span>
                  <span className="stat-pct">{mediumPct}%</span>
                </div>
                <span className="stat-value">{mediumCount}</span>
              </div>

              <div className="stat-card stat-hard">
                <div className="stat-top-row">
                  <span className="stat-label">Hard</span>
                  <span className="stat-pct">{hardPct}%</span>
                </div>
                <span className="stat-value">{hardCount}</span>
              </div>
            </div>

            {totalProblems > 0 && (
              <div className="progress-meter-container">
                <div className="progress-meter-bar">
                  <div
                    className="progress-segment segment-easy"
                    style={{ width: `${(easyCount / totalProblems) * 100}%` }}
                    title={`Easy: ${easyCount} (${easyPct}%)`}
                  />
                  <div
                    className="progress-segment segment-medium"
                    style={{ width: `${(mediumCount / totalProblems) * 100}%` }}
                    title={`Medium: ${mediumCount} (${mediumPct}%)`}
                  />
                  <div
                    className="progress-segment segment-hard"
                    style={{ width: `${(hardCount / totalProblems) * 100}%` }}
                    title={`Hard: ${hardCount} (${hardPct}%)`}
                  />
                </div>
              </div>
            )}
          </section>

          {/* Add Problem Form */}
          <section className="form-card" aria-label="Add solved problem">
            <div className="form-header">
              <span className="form-title">Add Solved Problem</span>
              <span className="form-hint">
                Search by title, ID (<code>#1486</code>), or paste a LeetCode URL
              </span>
            </div>

            <div className="form-row">
              <div className="add-input-wrapper" ref={addInputContainerRef}>
                <div className="input-with-icon">
                  <span className="input-icon">
                    <SearchIcon size={15} />
                  </span>
                  <input
                    ref={addInputRef}
                    onKeyDown={(e) => e.key === "Enter" && addProblem()}
                    type="text"
                    placeholder="Search problem title, #ID, or paste URL..."
                    value={title}
                    onFocus={() => title.trim() && setShowAddSuggestions(true)}
                    onChange={handleTitleChange}
                  />
                  {!title && <kbd className="input-kbd">/</kbd>}
                </div>

                {showAddSuggestions && title.trim() && addSuggestions.length > 0 && (
                  <div className="suggestions-dropdown add-dropdown">
                    <div className="suggestions-header">
                      <span>Matching Problems ({addSuggestions.length})</span>
                    </div>
                    <div className="suggestions-list">
                      {addSuggestions.map((item) => (
                        <div
                          key={`add-${item.slug}`}
                          className="suggestion-item"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            selectAddSuggestion(item);
                          }}
                        >
                          <div className="suggestion-left">
                            {item.id && <span className="suggestion-id">#{item.id}</span>}
                            <span className="suggestion-title" title={item.title}>
                              {item.title}
                            </span>
                          </div>
                          <div className="suggestion-right">
                            <span className="suggestion-topic">{item.topic}</span>
                            <span className={`diff-badge ${item.difficulty.toLowerCase()}`}>
                              {item.difficulty}
                            </span>
                            <button
                              type="button"
                              className="preview-link-btn"
                              title="Open on LeetCode"
                              aria-label={`Open ${item.title} on LeetCode`}
                              onClick={(e) => {
                                e.stopPropagation();
                                window.open(item.url, "_blank", "noopener,noreferrer");
                              }}
                            >
                              <ExternalLinkIcon size={12} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="select-wrapper">
                <select value={topic} onChange={(e) => setTopic(e.target.value)} aria-label="Topic">
                  <option value="" disabled>Topic</option>
                  {TOPICS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="select-wrapper">
                <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} aria-label="Difficulty">
                  <option value="" disabled>Difficulty</option>
                  {DIFFICULTIES.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </div>

              <button type="button" className="add-btn" onClick={() => addProblem()}>
                <PlusIcon size={15} />
                <span>Add</span>
              </button>
            </div>
          </section>

          {/* Filters & Toolbar */}
          <section className="control-bar-section" aria-label="Filter and export controls">
            <div className="filter-chips-row">
              <button
                type="button"
                className={`filter-chip ${activeFilter === "ALL" ? "active" : ""}`}
                onClick={() => setActiveFilter("ALL")}
              >
                All <span className="chip-count">{totalProblems}</span>
              </button>
              <button
                type="button"
                className={`filter-chip easy ${activeFilter === "Easy" ? "active" : ""}`}
                onClick={() => setActiveFilter("Easy")}
              >
                <span className="chip-dot easy" />
                Easy <span className="chip-count">{easyCount}</span>
              </button>
              <button
                type="button"
                className={`filter-chip medium ${activeFilter === "Medium" ? "active" : ""}`}
                onClick={() => setActiveFilter("Medium")}
              >
                <span className="chip-dot medium" />
                Medium <span className="chip-count">{mediumCount}</span>
              </button>
              <button
                type="button"
                className={`filter-chip hard ${activeFilter === "Hard" ? "active" : ""}`}
                onClick={() => setActiveFilter("Hard")}
              >
                <span className="chip-dot hard" />
                Hard <span className="chip-count">{hardCount}</span>
              </button>
              <button
                type="button"
                className={`filter-chip fav ${activeFilter === "FAVORITES" ? "active" : ""}`}
                onClick={() => setActiveFilter("FAVORITES")}
              >
                <StarIcon size={12} filled={activeFilter === "FAVORITES"} />
                Favorites <span className="chip-count">{favCount}</span>
              </button>
            </div>

            <div className="control-actions-row">
              <div className="filter-search-box">
                <span className="filter-search-icon">
                  <SearchIcon size={14} />
                </span>
                <input
                  type="text"
                  placeholder="Filter by title, topic, or note..."
                  value={filterSearch}
                  onChange={(e) => setFilterSearch(e.target.value)}
                />
                {filterSearch && (
                  <button
                    type="button"
                    className="clear-filter-btn"
                    aria-label="Clear search"
                    onClick={() => setFilterSearch("")}
                  >
                    <XIcon size={12} />
                  </button>
                )}
              </div>

              <div className="action-buttons-group">
                <button type="button" className="utility-btn" onClick={expandAllTopics} title="Expand all topic sections">
                  Expand all
                </button>
                <button type="button" className="utility-btn" onClick={collapseAllTopics} title="Collapse all topic sections">
                  Collapse all
                </button>
                <button type="button" className="utility-btn export-pdf-btn" onClick={exportPDF} title="Export PDF portfolio with embedded backup">
                  <DownloadIcon size={13} />
                  <span>Export PDF</span>
                </button>
                <button type="button" className="utility-btn import-pdf-btn" onClick={() => fileInputRef.current?.click()} title="Import problems from PDF or JSON backup">
                  <UploadIcon size={13} />
                  <span>Import</span>
                </button>
              </div>
            </div>
          </section>

          {/* Collection Header */}
          <div className="collection-header">
            <h2 className="collection-title">Solved Repository</h2>
            <span className="collection-count">
              {filteredProblems.length} {filteredProblems.length === 1 ? "problem" : "problems"}
            </span>
          </div>

          {topics.length === 0 ? (
            <div className="empty-state-card">
              <div className="empty-icon-wrap">
                <FolderIcon size={22} />
              </div>
              <h3>{filterSearch || activeFilter !== "ALL" ? "No matching problems" : "No problems logged yet"}</h3>
              <p>
                {filterSearch || activeFilter !== "ALL"
                  ? "Adjust your active filter or clear the search query."
                  : "Search by problem title, question number, or paste a LeetCode URL above to add your first entry."}
              </p>
              {(filterSearch || activeFilter !== "ALL") && (
                <button
                  type="button"
                  className="reset-filter-btn"
                  onClick={() => {
                    setActiveFilter("ALL");
                    setFilterSearch("");
                  }}
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            <div className="topics-container">
              {topics.map((topicName) => {
                const topicProblems = groupedByTopic[topicName];
                const isOpen = openTopics[topicName] ?? false;

                const counts = DIFFICULTIES.reduce((acc, diff) => {
                  acc[diff] = topicProblems.filter((i) => i.problem.difficulty === diff).length;
                  return acc;
                }, {});

                return (
                  <div className="topic-card" key={topicName}>
                    <button
                      type="button"
                      className="topic-header"
                      onClick={() => toggleTopic(topicName)}
                      aria-expanded={isOpen}
                    >
                      <div className="topic-header-left">
                        <span className="topic-folder-icon">
                          <FolderIcon size={15} />
                        </span>
                        <div className="topic-heading-meta">
                          <span className="topic-title">{topicName}</span>
                          <div className="topic-badges-row">
                            {counts.Easy > 0 && <span className="mini-badge easy">{counts.Easy}E</span>}
                            {counts.Medium > 0 && <span className="mini-badge medium">{counts.Medium}M</span>}
                            {counts.Hard > 0 && <span className="mini-badge hard">{counts.Hard}H</span>}
                          </div>
                        </div>
                      </div>

                      <div className="topic-header-right">
                        <span className="topic-total-pill">{topicProblems.length}</span>
                        <span className={`topic-arrow ${isOpen ? "open" : ""}`}>
                          <ChevronDownIcon size={15} />
                        </span>
                      </div>
                    </button>

                    {isOpen && (
                      <div className="topic-body">
                        {DIFFICULTIES.map((diff) => {
                          const diffProblems = topicProblems.filter(
                            (i) => i.problem.difficulty === diff
                          );

                          if (diffProblems.length === 0) return null;

                          return (
                            <div className={`difficulty-group group-${diff.toLowerCase()}`} key={diff}>
                              <div className="difficulty-group-header">
                                <span className={`difficulty-indicator ${diff.toLowerCase()}`}>
                                  <span className="diff-dot" />
                                  {diff}
                                </span>
                                <span className="difficulty-count-pill">
                                  {diffProblems.length}
                                </span>
                              </div>

                              <div className="difficulty-problems-list">
                                {diffProblems.map(({ problem, index }) => (
                                  <ProblemCard
                                    key={`${topicName}-${diff}-${problem.id || index}`}
                                    problem={problem}
                                    index={index}
                                    updateProblem={updateProblem}
                                    setDeleteIndex={setDeleteIndex}
                                    openNoteModal={openNoteModal}
                                    toggleFavorite={toggleFavorite}
                                  />
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Delete Confirmation Modal */}
          {deleteIndex !== null && (
            <div className="modal-overlay" onClick={() => setDeleteIndex(null)}>
              <div className="modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-icon-badge danger">
                  <TrashIcon size={18} />
                </div>
                <h3>Delete problem?</h3>
                <p>
                  Remove <strong>&ldquo;{problems[deleteIndex]?.title}&rdquo;</strong> from your log? This cannot be undone.
                </p>
                <div className="modal-buttons">
                  <button type="button" className="modal-cancel-btn" onClick={() => setDeleteIndex(null)}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="modal-confirm-btn"
                    onClick={() => {
                      deleteProblem(deleteIndex);
                      setDeleteIndex(null);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Duplicate Warning Modal */}
          {showDuplicateModal && (
            <div className="modal-overlay" onClick={() => setShowDuplicateModal(false)}>
              <div className="modal duplicate-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-icon-badge warning">
                  <AlertIcon size={18} />
                </div>
                <h3>Already logged</h3>
                <p>This problem is already in your solved repository.</p>
                <div className="modal-buttons">
                  <button
                    type="button"
                    className="modal-ok-btn"
                    onClick={() => setShowDuplicateModal(false)}
                  >
                    Got it
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Problem Study Note Modal */}
          {noteIndex !== null && (
            <div className="modal-overlay" onClick={() => setNoteIndex(null)}>
              <div className="modal note-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-icon-badge note">
                  <NoteIcon size={18} />
                </div>
                <h3>Study Notes</h3>
                <p className="note-subtitle">
                  {problems[noteIndex]?.title}
                </p>

                <textarea
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Write your intuition, time/space complexity, pattern, or edge cases..."
                  rows={6}
                  autoFocus
                />

                <div className="modal-buttons">
                  <button type="button" className="modal-cancel-btn" onClick={() => setNoteIndex(null)}>
                    Cancel
                  </button>
                  <button type="button" className="modal-save-btn" onClick={saveNoteModal}>
                    Save notes
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      )}
    </div>
  );
}

export default App;
