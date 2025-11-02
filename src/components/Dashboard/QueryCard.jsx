import React from "react";

const QueryCard = ({ name, message, time, answered }) => {
  return (
    <div className="bg-white shadow rounded-xl p-4 flex justify-between items-center">
      <div>
        <h4 className="font-semibold text-gray-800">{name}</h4>
        <p className="text-gray-600 text-sm">{message}</p>
      </div>
      <div className="text-right">
        <p className="text-xs text-gray-400">{time}</p>
        <span
          className={`text-xs px-2 py-1 rounded ${
            answered ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          }`}
        >
          {answered ? "Answered" : "Unanswered"}
        </span>
      </div>
    </div>
  );
};

export default QueryCard;
