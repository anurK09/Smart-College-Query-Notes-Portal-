// script.js

// function askQuestion() {
//   const questionInput = document.getElementById("questionInput").value.trim();

//   if (!questionInput) {
//     document.getElementById("questionMsg").innerText = "Please enter a question.";
//     return;
//   }

//   // Step 1: First try to find a similar answered question
//   fetch(`http://localhost:5000/api/student/search-answer?q=${encodeURIComponent(questionInput)}`)
//     .then(res => res.json())
//     .then(data => {
//       if (data.answer) {
//         // Found answer! Show it
//         document.getElementById("questionMsg").innerText = `✅ Answer: ${data.answer}`;
//       } else {
//         // No answer found, submit the question
//         submitNewQuestion(questionInput);
//       }
//     })
//     .catch(err => {
//       console.error("Search error:", err);
//       document.getElementById("questionMsg").innerText = "Error searching answer.";
//     });
// }



// Step 2: Submit the question if no answer exists
// function submitNewQuestion(questionText) {
//   fetch("http://localhost:5000/api/student/ask-question", {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json"
//     },
//     body: JSON.stringify({
//       questionText: questionText,
//       type: "general"
//     })
//   })
//     .then(res => res.json())
//     .then(data => {
//       document.getElementById("questionMsg").innerText = data.message || "Submitted!";
//       document.getElementById("questionInput").value = "";
//     })
//     .catch(err => {
//       console.error("Submit error:", err);
//       document.getElementById("questionMsg").innerText = "Error submitting question.";
//     });
// }



// function requestNotes() {
//   const subject = document.getElementById("subjectInput").value.trim();
//   const unit = document.getElementById("unitInput").value.trim();
//   const resultMsg = document.getElementById("noteResult");

//   if (!subject || !unit) {
//     resultMsg.innerText = "Please fill both fields.";
//     resultMsg.style.color = "red";
//     return;
//   }

//   fetch("http://localhost:5000/api/student/request-notes", {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json"
//     },
//     body: JSON.stringify({ subject, unit })
//   })
//     .then(res => res.json())
//     .then(data => {
//       console.log("📥 Notes API response:", data);
//       if (data.noteLink) {
//         // ✅ Note available
//         resultMsg.innerHTML = `✅ Note available: <a href="${data.noteLink}" target="_blank">Download</a>`;
//         resultMsg.style.color = "green";
//       } else {
//         // ❌ Not uploaded yet
//         resultMsg.innerText = data.message || "Note request submitted!";
//         resultMsg.style.color = "orange";
//       }

//       // Keep message for 4 seconds
//       setTimeout(() => {
//         resultMsg.innerText = "";
//       }, 4000);
//     })
//     .catch(err => {
//       console.error("Note request error:", err);
//       resultMsg.innerText = "Something went wrong.";
//       resultMsg.style.color = "red";
//     });
// }










// Updated script.js with better error handling

// Enhanced askQuestion function
async function askQuestion() {
  const questionInput = document.getElementById("questionInput").value.trim();
  const questionMsg = document.getElementById("questionMsg");

  if (!questionInput) {
    questionMsg.innerText = "Please enter a question.";
    questionMsg.style.color = "red";
    return;
  }

  try {
    // Step 1: Search for existing answer
    const searchRes = await fetch(`http://localhost:5000/api/student/search-answer?q=${encodeURIComponent(questionInput)}`);
    const searchData = await searchRes.json();

    if (searchData.answer) {
      questionMsg.innerHTML = `✅ Answer: ${searchData.answer}`;
      questionMsg.style.color = "green";
    } else {
      // Step 2: Submit new question if no answer found
      await submitNewQuestion(questionInput);
    }
  } catch (err) {
    console.error("Error:", err);
    questionMsg.innerText = "Error processing your question. Please try again.";
    questionMsg.style.color = "red";
  }
}

// Enhanced submitNewQuestion (now async)
async function submitNewQuestion(questionText) {
  const questionMsg = document.getElementById("questionMsg");
  
  try {
    const res = await fetch("http://localhost:5000/api/student/ask-question", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionText, type: "general" })
    });
    
    const data = await res.json();
    questionMsg.innerText = data.message || "Question submitted successfully!";
    questionMsg.style.color = "green";
    document.getElementById("questionInput").value = "";
  } catch (err) {
    console.error("Submit error:", err);
    questionMsg.innerText = "Failed to submit question. Please try again.";
    questionMsg.style.color = "red";
  }
}

// Enhanced requestNotes function
async function requestNotes() {
  const subject = document.getElementById("subjectInput").value.trim();
  const unit = document.getElementById("unitInput").value.trim();
  const resultMsg = document.getElementById("noteResult");

  if (!subject || !unit) {
    resultMsg.innerText = "Please fill both fields.";
    resultMsg.style.color = "red";
    return;
  }

  try {
    const res = await fetch("http://localhost:5000/api/student/request-notes", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ subject, unit })
    });
    
    const data = await res.json();
    console.log("Notes API response:", data);
    
    if (data.noteLink) {
      resultMsg.innerHTML = `✅ Note available: <a href="${data.noteLink}" target="_blank">Download</a>`;
      resultMsg.style.color = "green";
    } else {
      resultMsg.innerText = data.message || "Note request submitted!";
      resultMsg.style.color = "orange";
    }
    
    setTimeout(() => resultMsg.innerText = "", 4000);
  } catch (err) {
    console.error("Note request error:", err);
    resultMsg.innerText = "Failed to process note request.";
    resultMsg.style.color = "red";
  }
}

// Keep all other existing functions as they are

function uploadAnswer() {
  const questionId = document.getElementById("questionIdInput").value.trim();
  const answerText = document.getElementById("answerTextInput").value.trim();
  const resultMsg = document.getElementById("uploadAnswerMsg");

  if (!questionId || !answerText) {
    resultMsg.innerText = "Please fill both fields.";
    resultMsg.style.color = "red";
    return;
  }

  fetch("http://localhost:5000/api/admin/upload-answer", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ questionId, answerText })
  })
    .then(res => res.json())
    .then(data => {
      resultMsg.innerText = data.message || "Answer uploaded!";
      resultMsg.style.color = "green";
      document.getElementById("questionIdInput").value = "";
      document.getElementById("answerTextInput").value = "";

      setTimeout(() => {
        resultMsg.innerText = "";
      }, 4000);
    })
    .catch(err => {
      console.error("Upload error:", err);
      resultMsg.innerText = "Error uploading answer.";
      resultMsg.style.color = "red";
    });
}

// ==================== Admin Fetch Unanswered Questions ====================

function fetchUnansweredQuestions() {
  fetch("http://localhost:5000/api/admin/unanswered-questions")
    .then(res => res.json())
    .then(data => {
      const list = document.getElementById("unansweredList");
      list.innerHTML = "";

      if (data.questions && data.questions.length > 0) {
        data.questions.forEach(q => {
          const li = document.createElement("li");
          li.innerHTML = `
            <strong>${q.questionText}</strong><br>
            <input type="text" placeholder="Your answer" id="answer-${q._id}">
            <button onclick="submitAnswer('${q._id}')">Submit</button>
          `;
          list.appendChild(li);
        });
      } else {
        list.innerHTML = "<li>No unanswered questions.</li>";
      }
    })
    .catch(err => {
      console.error("Error fetching questions:", err);
    });
}

function submitAnswer(questionId) {
  const input = document.getElementById(`answer-${questionId}`);
  const answer = input.value.trim();
  if (!answer) {
    alert("Please enter an answer.");
    return;
  }

  fetch("http://localhost:5000/api/admin/answer-question", {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      questionId,
      answer
    })
  })
    .then(res => res.json())
    .then(data => {
      alert(data.message || "Answer submitted!");
      fetchUnansweredQuestions(); // Refresh the list
    })
    .catch(err => {
      console.error("Error submitting answer:", err);
      alert("Something went wrong.");
    });
}

// example when user submits question from frontend
const userQuery = inputElement.value;

fetch(`/api/student/semantic-search?q=${encodeURIComponent(userQuery)}`)
  .then(res => res.json())
  .then(data => {
    if (data.answer) {
      // Show the found answer to the student
      chatOutput.innerHTML += `<div class="bot-msg">Answer: ${data.answer}</div>`;
    } else {
      chatOutput.innerHTML += `<div class="bot-msg">${data.message}</div>`;
    }
  })
  .catch(err => {
    console.error("Semantic search failed:", err);
    chatOutput.innerHTML += `<div class="bot-msg">An error occurred. Try again later.</div>`;
  });
