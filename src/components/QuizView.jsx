import React, { useState, useEffect, useMemo } from 'react';

// Utility to shuffle an array
const shuffleArray = (array) => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};

const QuizView = ({ quiz, onBack }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  
  // Pre-shuffle all options when the quiz is loaded so they don't re-shuffle on next/prev
  const shuffledQuiz = useMemo(() => {
    return {
      ...quiz,
      questions: quiz.questions.map(q => ({
        ...q,
        shuffledOptions: shuffleArray(q.options)
      }))
    };
  }, [quiz]);

  const currentQuestion = shuffledQuiz.questions[currentIndex];
  const isLastQuestion = currentIndex === shuffledQuiz.questions.length - 1;
  const isFirstQuestion = currentIndex === 0;

  const handleOptionSelect = (option) => {
    if (answers[currentIndex]) return; // prevent changing answer after selection
    setAnswers(prev => ({
      ...prev,
      [currentIndex]: option
    }));
  };

  const getOptionClass = (option) => {
    const selectedAnswer = answers[currentIndex];
    
    // If user hasn't answered yet, no class
    if (!selectedAnswer) return 'option-button';

    // If this option is the correct one, always highlight it green once answered
    if (option === currentQuestion.correctAnswer) {
      return 'option-button correct';
    }

    // If user selected this wrong option, highlight it red
    if (option === selectedAnswer) {
      return 'option-button incorrect';
    }

    // Default for unselected/other options
    return 'option-button';
  };

  const handleNext = () => {
    if (!isLastQuestion) setCurrentIndex(prev => prev + 1);
  };

  const handlePrev = () => {
    if (!isFirstQuestion) setCurrentIndex(prev => prev - 1);
  };

  return (
    <div className="glass-panel fade-in">
      <div className="quiz-header">
        <button className="btn btn-secondary" onClick={onBack}>
          ← Back to Documents
        </button>
        <div className="progress-text">
          Question {currentIndex + 1} of {shuffledQuiz.questions.length}
        </div>
      </div>

      <h2 className="question-text">{currentQuestion.text}</h2>

      <div className="options-list">
        {currentQuestion.shuffledOptions.map((option, idx) => (
          <button
            key={idx}
            className={getOptionClass(option)}
            onClick={() => handleOptionSelect(option)}
            disabled={!!answers[currentIndex]}
          >
            {option}
            {answers[currentIndex] && option === currentQuestion.correctAnswer && (
              <span style={{ fontSize: '1.2rem' }}>✓</span>
            )}
            {answers[currentIndex] === option && option !== currentQuestion.correctAnswer && (
              <span style={{ fontSize: '1.2rem' }}>✗</span>
            )}
          </button>
        ))}
      </div>

      <div className="nav-buttons">
        <button 
          className="btn btn-secondary" 
          onClick={handlePrev} 
          disabled={isFirstQuestion}
        >
          Previous
        </button>
        
        {isLastQuestion ? (
          <button className="btn" onClick={onBack}>
            Finish Quiz
          </button>
        ) : (
          <button className="btn" onClick={handleNext}>
            Next
          </button>
        )}
      </div>
    </div>
  );
};

export default QuizView;
