import React from 'react';

const DocumentSelector = ({ quizzes, onSelect }) => {
  return (
    <div className="glass-panel fade-in">
      <h1>Select a Document</h1>
      <p style={{ textAlign: 'center', marginBottom: '2rem' }}>
        Choose one of your uploaded documents below to start the quiz.
      </p>
      
      <div className="doc-grid">
        {quizzes.map((quiz) => (
          <div 
            key={quiz.id} 
            className="doc-card"
            onClick={() => onSelect(quiz)}
          >
            <div className="doc-icon">{quiz.icon}</div>
            <h2>{quiz.title}</h2>
            <p>{quiz.questions.length} Questions</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DocumentSelector;
