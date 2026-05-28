import React, { useState } from 'react';
import { quizzes } from './data/quizzes';
import DocumentSelector from './components/DocumentSelector';
import QuizView from './components/QuizView';

function App() {
  const [selectedQuiz, setSelectedQuiz] = useState(null);

  return (
    <>
      {!selectedQuiz ? (
        <DocumentSelector 
          quizzes={quizzes} 
          onSelect={(quiz) => setSelectedQuiz(quiz)} 
        />
      ) : (
        <QuizView 
          quiz={selectedQuiz} 
          onBack={() => setSelectedQuiz(null)} 
        />
      )}
    </>
  );
}

export default App;
