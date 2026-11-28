import { useEffect, useMemo, useState } from "react";
import {
  deleteMood,
  getMoods,
  updateMood,
} from "../../../connection/mood-connection/MoodConnection";
import UserDashboard from "../UserDashboard";
import "./UserMoodStyle.css";

function formatCreationDate(value) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export default function UserMoodList() {
  const [moods, setMoods] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [savingId, setSavingId] = useState(null);

  const [editStatus, setEditStatus] = useState("");
  const [editTroubles, setEditTroubles] = useState("");

  useEffect(() => {
    let active = true;

    getMoods()
      .then((entries) => {
        if (!active) return;

        setMoods(Array.isArray(entries) ? entries : []);
        setError("");
      })
      .catch((requestError) => {
        if (!active) return;

        setError("Mood entries could not be loaded. Please try again.");

        console.error("Error loading mood entries:", requestError);
      })
      .finally(() => {
        if (active) {
          setIsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const sortedMoods = useMemo(
    () =>
      [...moods].sort(
        (first, second) =>
          new Date(second.creationDate) - new Date(first.creationDate),
      ),
    [moods],
  );

  const averageScore = moods.length
    ? (
        moods.reduce((total, mood) => total + Number(mood.status || 0), 0) /
        moods.length
      ).toFixed(1)
    : "--";

  const recentScores = sortedMoods.slice(0, 7).reverse();
  const metrics = [
    { label: "Total check-ins", value: moods.length, tone: "coral" },
    { label: "Average mood", value: `${averageScore} / 10`, tone: "teal" },
    {
      label: "Most recent",
      value: sortedMoods.length
        ? formatCreationDate(sortedMoods[0].creationDate)
        : "--",
      tone: "gold",
      valueClassName: "mood-metric__date",
    },
  ];
  const trend = recentScores.length
    ? {
        title: "Mood trend",
        scale: "1 low · 10 high",
        entries: recentScores,
        getKey: (mood) => mood.moodId,
        getScore: (mood) =>
          Math.min(10, Math.max(0, Number(mood.status) || 0)),
        getLabel: (_mood, score) => score,
        getTitle: (mood, score) =>
          `${score} out of 10, ${formatCreationDate(mood.creationDate)}`,
      }
    : null;

  function handleEditMood(mood) {
    setEditingId(mood.moodId);
    setEditStatus(mood.status);
    setEditTroubles(mood.troubles || "");
    setError("");
  }

  function handleCancelEdit() {
    setEditingId(null);
    setEditStatus("");
    setEditTroubles("");
  }

  async function handleUpdateMood(moodId) {
    setSavingId(moodId);
    setError("");

    try {
      const updatedMood = {
        status: Number(editStatus),
        troubles: editTroubles,
      };

      await updateMood(moodId, updatedMood);

      setMoods((currentMoods) =>
        currentMoods.map((mood) =>
          mood.moodId === moodId
            ? {
                ...mood,
                status: updatedMood.status,
                troubles: updatedMood.troubles,
              }
            : mood,
        ),
      );

      handleCancelEdit();
    } catch (requestError) {
      setError("This mood entry could not be updated. Please try again.");

      console.error(`Error updating mood entry ${moodId}:`, requestError);
    } finally {
      setSavingId(null);
    }
  }

  async function handleDeleteMood(moodId) {
    setDeletingId(moodId);
    setError("");

    try {
      await deleteMood(moodId);

      setMoods((currentMoods) =>
        currentMoods.filter((mood) => mood.moodId !== moodId),
      );
    } catch (requestError) {
      setError("This mood entry could not be deleted. Please try again.");

      console.error(`Error deleting mood entry ${moodId}:`, requestError);
    } finally {
      setDeletingId(null);
    }
  }

  let moodHistory;

  if (isLoading) {
    moodHistory = (
      <output className="mood-dashboard__message">
        Loading mood entries...
      </output>
    );
  } else if (sortedMoods.length === 0) {
    moodHistory = (
      <p className="mood-dashboard__message">
        No mood entries yet. Your check-ins will appear here.
      </p>
    );
  } else {
    moodHistory = (
      <ul className="mood-history__list">
        {sortedMoods.map((mood) => {
          const isEditing = editingId === mood.moodId;
          const isSaving = savingId === mood.moodId;
          const isDeleting = deletingId === mood.moodId;

          return (
            <li className="mood-entry" key={mood.moodId}>
              <span
                className="mood-entry__score"
                aria-label={`Mood score ${mood.status} out of 10`}
              >
                {isEditing ? editStatus || "-" : mood.status}
              </span>

              <div className="mood-entry__content">
                {isEditing ? (
                  <>
                    <div className="mood-entry__topline">
                      <span className="mood-entry__title">Edit mood</span>

                      <time dateTime={mood.creationDate}>
                        {formatCreationDate(mood.creationDate)}
                      </time>
                    </div>

                    <div className="mood-entry__edit-fields">
                      <label>
                        Mood score
                        <input
                          type="number"
                          min="1"
                          max="10"
                          value={editStatus}
                          onChange={(e) => setEditStatus(e.target.value)}
                        />
                      </label>

                      <label>
                        Troubles
                        <input
                          type="text"
                          value={editTroubles}
                          onChange={(e) => setEditTroubles(e.target.value)}
                        />
                      </label>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="mood-entry__topline">
                      <span className="mood-entry__title">
                        Mood score {mood.status}
                      </span>

                      <time dateTime={mood.creationDate}>
                        {formatCreationDate(mood.creationDate)}
                      </time>
                    </div>

                    <p>{mood.troubles || "No notes added."}</p>
                  </>
                )}
              </div>

              <div className="mood-entry__actions">
                {isEditing ? (
                  <>
                    <button
                      className="mood-entry__save"
                      type="button"
                      onClick={() => handleUpdateMood(mood.moodId)}
                      disabled={isSaving}
                    >
                      {isSaving ? "Saving..." : "Save"}
                    </button>

                    <button
                      className="mood-entry__cancel"
                      type="button"
                      onClick={handleCancelEdit}
                      disabled={isSaving}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="mood-entry__edit"
                      type="button"
                      onClick={() => handleEditMood(mood)}
                      disabled={isDeleting || editingId !== null}
                    >
                      Edit
                    </button>

                    <button
                      className="mood-entry__delete"
                      type="button"
                      onClick={() => handleDeleteMood(mood.moodId)}
                      disabled={isDeleting || editingId !== null}
                      aria-label={`Delete mood entry from ${formatCreationDate(
                        mood.creationDate,
                      )}`}
                    >
                      {isDeleting ? "Deleting..." : "Delete"}
                    </button>
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  return (
    <UserDashboard
      variant="mood"
      rootClassName="uml mood-dashboard"
      contentClassName="uml-container"
      dashboardId="mood-dashboard-title"
      historyId="mood-history-title"
      count={moods.length}
      metricsLabel="Mood summary"
      metrics={metrics}
      trend={trend}
      error={error}
      history={moodHistory}
    />
  );
}
