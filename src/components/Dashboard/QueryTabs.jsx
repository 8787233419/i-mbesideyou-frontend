import React, { useState } from "react";
import QueryCard from "./QueryCard";
import { API } from "../../config/api";

const QueryTabs = ({ data, refreshData }) => {
  const [tab, setTab] = useState("recent");
  const [processing, setProcessing] = useState(null);
  const [answerModal, setAnswerModal] = useState(null);
  const [approvedAnswer, setApprovedAnswer] = useState("");

  const filteredData =
    tab === "recent" ? data.slice(0, 5) : data.filter((q) => q.status === "pending");

  const handleResolve = async (id) => {
    try {
      setProcessing(id);
      await API.queries.updateQuery(id, { status: "resolved" });
      refreshData();
    } catch (e) {
      console.error("Error resolving query:", e);
    } finally {
      setProcessing(null);
    }
  };

  const handleDelete = async (id) => {
    try {
      setProcessing(id);
      await API.queries.deleteQuery(id);
      refreshData();
    } catch (e) {
      console.error("Error deleting query:", e);
    } finally {
      setProcessing(null);
    }
  };

  const openAnswerModal = (query) => {
    setAnswerModal(query);
    setApprovedAnswer("");
  };

  const closeAnswerModal = () => {
    setAnswerModal(null);
    setApprovedAnswer("");
  };

  const handleSubmitAnswer = async () => {
    if (!approvedAnswer.trim()) {
      alert("Please enter an answer");
      return;
    }

    try {
      setProcessing(answerModal.id);
      await API.queries.approveAnswer({
        query_id: answerModal.id,
        query: answerModal.generated_query || answerModal.original_message,
        approved_answer: approvedAnswer,
      });
      alert("✅ Answer saved! System will use it for similar queries.");
      closeAnswerModal();
      refreshData();
    } catch (e) {
      console.error("Error saving answer:", e);
      alert("Failed to save answer");
    } finally {
      setProcessing(null);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow p-4 mt-6">
      {/* Tabs */}
      <div className="flex space-x-4 mb-4 border-b pb-2">
        <button
          onClick={() => setTab("recent")}
          className={`${
            tab === "recent" ? "text-blue-600 font-semibold" : "text-gray-500"
          }`}
        >
          Recent Activity
        </button>
        <button
          onClick={() => setTab("unanswered")}
          className={`${
            tab === "unanswered" ? "text-blue-600 font-semibold" : "text-gray-500"
          }`}
        >
          Unanswered Queries
        </button>
      </div>

      {/* Queries */}
      <div className="space-y-3">
        {filteredData.map((q, i) => (
          <div
            key={i}
            className="bg-gray-50 p-4 rounded-xl shadow-sm"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800">{q.original_message || "Unknown"}</h4>
                <p className="text-gray-600 text-sm mt-1">Query: {q.generated_query}</p>
                <p className="text-gray-500 text-xs mt-1">Confidence: {q.confidence_score}%</p>
                {q.generated_reply && (
                  <p className="text-gray-600 text-sm mt-2 italic">Reply: {q.generated_reply}</p>
                )}
              </div>
              <span className={`text-xs px-2 py-1 rounded ${
                q.status === "resolved" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700"
              }`}>
                {q.status}
              </span>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => openAnswerModal(q)}
                disabled={processing === q.id}
                className="text-sm bg-blue-500 text-white px-3 py-1 rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                ✅ Answer & Learn
              </button>
              <button
                onClick={() => handleResolve(q.id)}
                disabled={processing === q.id}
                className="text-sm bg-green-500 text-white px-3 py-1 rounded-lg hover:bg-green-600 disabled:opacity-50"
              >
                Resolve
              </button>
              <button
                onClick={() => handleDelete(q.id)}
                disabled={processing === q.id}
                className="text-sm bg-red-500 text-white px-3 py-1 rounded-lg hover:bg-red-600 disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        ))}

        {filteredData.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-4">
            No queries found.
          </p>
        )}
      </div>

      {/* Answer Modal */}
      {answerModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Provide Approved Answer</h3>
            
            <div className="mb-4 bg-gray-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600"><strong>User Message:</strong></p>
              <p className="text-gray-800">{answerModal.original_message}</p>
            </div>

            <div className="mb-4 bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-gray-600"><strong>Generated Query:</strong></p>
              <p className="text-gray-800">{answerModal.generated_query}</p>
            </div>

            {answerModal.generated_reply && (
              <div className="mb-4 bg-yellow-50 p-3 rounded-lg">
                <p className="text-sm text-gray-600"><strong>AI's Reply ({answerModal.confidence_score}%):</strong></p>
                <p className="text-gray-800 italic">{answerModal.generated_reply}</p>
              </div>
            )}

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2">
                Enter Correct Answer (WhatsApp message):
              </label>
              <textarea
                value={approvedAnswer}
                onChange={(e) => setApprovedAnswer(e.target.value)}
                placeholder="Type the correct answer that users should receive..."
                className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                rows={4}
              />
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleSubmitAnswer}
                disabled={processing === answerModal.id}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
              >
                {processing === answerModal.id ? "Saving..." : "Save & Learn"}
              </button>
              <button
                onClick={closeAnswerModal}
                className="px-6 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QueryTabs;
