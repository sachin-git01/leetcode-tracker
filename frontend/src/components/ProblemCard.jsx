import { useState } from "react";
import { ExternalLinkIcon, NoteIcon, StarIcon } from "./Icons";
import "./ProblemCard.css";

function ProblemCard({
  problem,
  index,
  updateProblem,
  setDeleteIndex,
  openNoteModal,
  toggleFavorite,
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(problem.title);

  const handleSave = () => {
    const trimmedTitle = editedTitle.trim();
    if (trimmedTitle === "") return;
    updateProblem(index, { title: trimmedTitle });
    setIsEditing(false);
  };

  const handleStartEdit = () => {
    setEditedTitle(problem.title);
    setIsEditing(true);
  };

  const slug = problem.title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  const leetcodeLink = problem.leetcodeUrl || `https://leetcode.com/problems/${slug}/`;
  const diffClass = (problem.difficulty || "Easy").toLowerCase();
  const isFav = Boolean(problem.isFavorite);

  return (
    <div className={`problem-row ${isFav ? "is-favorite-row" : ""}`}>
      {toggleFavorite && (
        <button
          type="button"
          className={`fav-star-btn ${isFav ? "active" : ""}`}
          title={isFav ? "Remove from Favorites" : "Mark as Favorite"}
          aria-label={isFav ? "Remove from Favorites" : "Mark as Favorite"}
          onClick={() => toggleFavorite(index)}
        >
          <StarIcon size={15} filled={isFav} />
        </button>
      )}

      <div className="problem-primary-col">
        {isEditing ? (
          <input
            type="text"
            className="problem-edit-input"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
              if (e.key === "Escape") setIsEditing(false);
            }}
            autoFocus
          />
        ) : (
          <a
            href={leetcodeLink}
            target="_blank"
            rel="noopener noreferrer"
            className="problem-title-link"
            title={`Open "${problem.title}" on LeetCode`}
          >
            <span className="problem-name-text">{problem.title}</span>
            <span className="leetcode-link-icon" aria-hidden="true">
              <ExternalLinkIcon size={12} />
            </span>
          </a>
        )}
      </div>

      <div className="problem-topic-col">
        <span className="topic-pill">{problem.topic}</span>
      </div>

      <div className="problem-difficulty-col">
        <span className={`diff-chip ${diffClass}`}>
          <span className="diff-dot" />
          {problem.difficulty}
        </span>
      </div>

      <div className="problem-note-col">
        <button
          type="button"
          className={`note-action-btn ${problem.note ? "has-note" : ""}`}
          title={problem.note ? "View / Edit Note" : "Add Note"}
          onClick={() => openNoteModal(index)}
        >
          <NoteIcon size={12} />
          <span>{problem.note ? "Note" : "Add note"}</span>
        </button>
      </div>

      <div className="problem-actions-col">
        {isEditing ? (
          <button type="button" className="row-save-btn" onClick={handleSave} title="Save title">
            Save
          </button>
        ) : (
          <button type="button" className="edit-btn" onClick={handleStartEdit} title="Edit problem title">
            Edit
          </button>
        )}

        <button type="button" className="delete-btn" onClick={() => setDeleteIndex(index)} title="Delete problem">
          Delete
        </button>
      </div>
    </div>
  );
}

export default ProblemCard;
