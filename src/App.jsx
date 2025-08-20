/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Trophy, CheckCircle, XCircle } from 'lucide-react'; 

const API_URL = 'http://localhost:5000/api'; 

function App() {
  const [questions, setQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [name, setName] = useState('');
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchQuestions();
    fetchLeaderboard();
  }, []);

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API_URL}/quiz`);
      setQuestions(response.data);
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch quiz questions. Please check the backend server.');
      setLoading(false);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const response = await axios.get(`${API_URL}/leaderboard`);
      setLeaderboard(response.data);
    } catch (err) {
      console.error('Failed to fetch leaderboard:', err);
    }
  };

  const handleAnswerClick = (selectedOption) => {
    if (questions[currentQuestionIndex].answer === selectedOption) {
      setScore(score + 1);
    }
  
    const nextQuestion = currentQuestionIndex + 1;
    if (nextQuestion < questions.length) {
      setCurrentQuestionIndex(nextQuestion);
    } else {
      setShowResult(true);
    }
  };

  const handleSubmitScore = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API_URL}/leaderboard`, { name, score });
      fetchLeaderboard();
      setName('');
      setShowLeaderboard(true);
    } catch (err) {
      console.error('Failed to submit score:', err);
    }
  };

  const handleRestart = () => {
    setCurrentQuestionIndex(0);
    setScore(0);
    setShowResult(false);
    setShowLeaderboard(false);
    fetchQuestions(); 
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-2xl font-semibold text-gray-700">Loading quiz...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="text-2xl font-semibold text-red-600">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4 font-inter">
      <div className="w-full max-w-2xl bg-white p-8 rounded-xl shadow-lg">
        <h1 className="text-3xl font-bold text-center mb-6 text-gray-800">Quiz App</h1>

        {!showResult && (
          <div className="flex flex-col gap-6">
            <h2 className="text-xl font-semibold text-center text-gray-700">
              Question {currentQuestionIndex + 1} of {questions.length}
            </h2>
            <div className="bg-blue-50 p-6 rounded-lg">
              <p className="text-lg text-blue-800 font-medium">{questions[currentQuestionIndex]?.question}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {questions[currentQuestionIndex]?.options.map((option, index) => (
                <button
                  key={index}
                  onClick={() => handleAnswerClick(option)}
                  className="bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition duration-300 transform hover:scale-105 shadow-md"
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        )}

        {showResult && !showLeaderboard && (
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">Quiz Complete!</h2>
            <p className="text-xl text-gray-700 mb-6">
              You scored <span className="font-bold text-green-600">{score}</span> out of <span className="font-bold">{questions.length}</span>.
            </p>
            <form onSubmit={handleSubmitScore} className="flex flex-col items-center gap-4">
              <input
                type="text"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full max-w-xs px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                className="bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-8 rounded-lg transition duration-300 shadow-md"
              >
                Submit Score
              </button>
            </form>
            <button
                onClick={handleRestart}
                className="mt-4 bg-gray-500 hover:bg-gray-600 text-white font-semibold py-2 px-6 rounded-lg transition duration-300 shadow-md"
              >
                Play Again
              </button>
          </div>
        )}

        {showLeaderboard && (
          <div className="text-center">
            <div className="flex justify-center items-center gap-2 mb-4">
              <Trophy className="w-8 h-8 text-yellow-500" />
              <h2 className="text-2xl font-bold text-gray-800">Leaderboard</h2>
            </div>
            <ul className="divide-y divide-gray-200">
              {leaderboard.length > 0 ? (
                leaderboard.map((entry, index) => (
                  <li key={entry._id} className="py-3 flex justify-between items-center text-gray-700">
                    <span className="font-medium text-lg">{index + 1}. {entry.name}</span>
                    <span className="font-bold text-blue-600 text-xl">{entry.score}</span>
                  </li>
                ))
              ) : (
                <li className="py-3 text-gray-500 italic">No scores yet. Be the first to play!</li>
              )}
            </ul>
            <button
              onClick={handleRestart}
              className="mt-6 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-3 px-8 rounded-lg transition duration-300 shadow-md"
            >
              Play Again
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

export default App;