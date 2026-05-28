const fs = require('fs');

function parseMidterm2(text) {
  const lines = text.split('\n');
  const questions = [];
  let currentQ = null;
  
  for (let line of lines) {
    line = line.trim();
    if (!line) continue;
    
    if (line.startsWith('*****') || line.startsWith('< question') || line.startsWith('<question')) {
      if (currentQ) {
        if (currentQ.options.length > 0) questions.push(currentQ);
      }
      currentQ = {
        id: 'q' + (questions.length + 1),
        text: line.replace(/^\*+/, '').replace(/^<\s*question\d*\s*>\s*/, '').trim(),
        options: [],
        correctAnswer: ''
      };
    } else if (line.startsWith('::::::::')) {
      if (currentQ) {
        const opt = line.replace(/^::::::::/, '').trim();
        if (opt) {
          currentQ.options.push(opt);
          if (currentQ.options.length === 1) {
            currentQ.correctAnswer = opt; // Assume first is correct
          }
        }
      }
    } else {
      if (currentQ && currentQ.options.length === 0) {
          // append to question text
          currentQ.text += ' ' + line;
      } else if (currentQ) {
         // might be another option without prefix?
         if (line.length > 0 && !line.includes('::::::::')) {
            // some lines are just wrapped options, let's treat them as option if they don't look like question
            // actually, in Midterm 2, some options are broken into multiple lines or missing ::::::::
            // let's look at 'in amplification'
            const lastOptIdx = currentQ.options.length - 1;
            if (lastOptIdx >= 0) {
               currentQ.options[lastOptIdx] += ' ' + line;
               if (lastOptIdx === 0) currentQ.correctAnswer = currentQ.options[lastOptIdx];
            }
         }
      }
    }
  }
  if (currentQ && currentQ.options.length > 0) questions.push(currentQ);
  return questions;
}

function parseFinal(text) {
  const lines = text.split('\n');
  const questions = [];
  let currentQ = null;
  let qText = '';
  
  for (let i = 0; i < lines.length; i++) {
    let line = lines[i].trim();
    if (!line) continue;
    
    // In Final MCQs, format is usually:
    // Question text
    // Answer! or <variant> Answer
    
    if (line.endsWith('!') || line.startsWith('<variant>')) {
      let ans = line.replace(/^<variant>\s*/, '').replace(/!$/, '').trim();
      questions.push({
        id: 'q' + (questions.length + 1),
        text: qText.trim(),
        options: [ans],
        correctAnswer: ans
      });
      qText = '';
    } else if (i < lines.length - 1 && (lines[i+1].trim().endsWith('!') || lines[i+1].trim().startsWith('<variant>'))) {
      qText += (qText ? ' ' : '') + line;
    } else {
      // It might be a question followed by answer without ! or <variant>
      // Let's check if the next line is an answer
      // This is tricky, let's just collect until we find an answer
      qText += (qText ? ' ' : '') + line;
      
      // Heuristic: if qText is question, next line might be answer
      if (i < lines.length - 1 && !lines[i+1].trim().endsWith('!') && !lines[i+1].trim().startsWith('<variant>')) {
         // Actually, let's look at the file. Many lines are just:
         // Question: (1)
         // Answer
         if (qText.endsWith(':') || qText.endsWith(':(1)') || qText.endsWith('?')) {
            let ans = lines[i+1].trim();
            if (ans && !ans.endsWith('?') && !ans.endsWith(':')) {
               questions.push({
                 id: 'q' + (questions.length + 1),
                 text: qText.trim(),
                 options: [ans],
                 correctAnswer: ans
               });
               qText = '';
               i++; // skip answer line
            }
         }
      }
    }
  }
  
  // Post-process to add 3 random incorrect options from other questions
  for (let q of questions) {
    const others = questions.filter(x => x !== q && x.correctAnswer !== q.correctAnswer);
    // Shuffle others
    for (let i = others.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [others[i], others[j]] = [others[j], others[i]];
    }
    for (let i = 0; i < Math.min(3, others.length); i++) {
      q.options.push(others[i].correctAnswer);
    }
  }
  
  return questions;
}

function parseMidterm1(text) {
  const lines = text.split('\n');
  const questions = [];
  let currentQ = null;
  
  for (let line of lines) {
    line = line.trim();
    if (!line) continue;
    
    if (line.startsWith('<') && line.includes('****')) {
      if (currentQ) {
        if (currentQ.options.length > 0) questions.push(currentQ);
      }
      currentQ = {
        id: 'q' + (questions.length + 1),
        text: line.replace(/^<\s*\**\d*\s*>\s*/, '').trim(),
        options: [],
        correctAnswer: ''
      };
    } else if (line.startsWith('<????t>')) {
      if (currentQ) {
        const opt = line.replace(/^<\?\?\?\?t>\s*/, '').trim();
        if (opt) {
          currentQ.options.push(opt);
          if (currentQ.options.length === 1) {
            currentQ.correctAnswer = opt;
          }
        }
      }
    } else {
      if (currentQ && currentQ.options.length === 0) {
          currentQ.text += ' ' + line;
      }
    }
  }
  if (currentQ && currentQ.options.length > 0) questions.push(currentQ);
  return questions;
}

const midterm2 = fs.readFileSync('Midterm 2.txt', 'utf8');
const finalMCQ = fs.readFileSync('Molecular Biology final mcqs 1 course.txt', 'utf8');
const midterm1 = fs.readFileSync('Molecular biology midterm 1 question.txt', 'utf8');

const doc1Questions = parseMidterm2(midterm2);
const doc2Questions = parseFinal(finalMCQ);
const doc3Questions = parseMidterm1(midterm1);

const quizzes = [
  {
    id: 'doc1',
    title: 'Midterm 2',
    icon: '📝',
    questions: doc1Questions
  },
  {
    id: 'doc2',
    title: 'Molecular Biology Final MCQs',
    icon: '🧬',
    questions: doc2Questions
  },
  {
    id: 'doc3',
    title: 'Molecular Biology Midterm 1',
    icon: '🔬',
    questions: doc3Questions
  }
];

const jsContent = `export const quizzes = ${JSON.stringify(quizzes, null, 2)};\n`;
fs.writeFileSync('quiz-app/src/data/quizzes.js', jsContent);
console.log('Successfully written to quizzes.js');
console.log('Doc1 questions:', doc1Questions.length);
console.log('Doc2 questions:', doc2Questions.length);
console.log('Doc3 questions:', doc3Questions.length);
