const chatBox = document.getElementById("chatBox");
const userInput = document.getElementById("userInput");
const startBtn = document.getElementById("startBtn");
const pageTitle = document.getElementById("pageTitle");
const clearBtn = document.getElementById("clearBtn");
const fileInput = document.getElementById("fileInput");

// ================= Sidebar =================

document.querySelectorAll(".sidebar ul li").forEach(item => {

    item.addEventListener("click", () => {

        document.querySelectorAll(".sidebar ul li").forEach(li => {
            li.classList.remove("active");
        });

        item.classList.add("active");

        const tool = item.dataset.tool;

        switch(tool){

            case "chat":
                pageTitle.innerHTML = "🤖 AI Chat Assistant";
                userInput.placeholder = "Ask anything...";
                break;

            case "roadmap":
                pageTitle.innerHTML = "🧠 AI Roadmap Generator";
                userInput.placeholder = "Example: Python Roadmap";
                break;

            case "review":
                pageTitle.innerHTML = "💻 Code Review";
                userInput.placeholder = "Paste your code...";
                break;

            case "bug":
                pageTitle.innerHTML = "🐞 Bug Fixer";
                userInput.placeholder = "Describe your bug...";
                break;

            case "project":
                pageTitle.innerHTML = "🚀 Project Generator";
                userInput.placeholder = "Example: AI Project";
                break;

            case "resume":
                pageTitle.innerHTML = "📄 Resume Analyzer";
                userInput.placeholder = "Paste your resume...";
                break;

            case "interview":
                pageTitle.innerHTML = "🎤 Interview Coach";
                userInput.placeholder = "Ask interview questions...";
                break;

        }

    });

});

// ================= Send Message =================

async function sendMessage(){

    const prompt = userInput.value.trim();
    const activeTool = document.querySelector(".sidebar li.active");
    const tool = activeTool ? activeTool.dataset.tool : "chat";
    const file = fileInput.files[0];

    if(prompt==="" && !file) return;

    if(prompt!==""){

        const userMsg=document.createElement("div");
        userMsg.className="message user";
        userMsg.innerText=prompt;
        chatBox.appendChild(userMsg);

    }

    const aiMsg=document.createElement("div");
    aiMsg.className="message ai";
    aiMsg.innerHTML="<div class='loader'></div> Thinking...";
    chatBox.appendChild(aiMsg);

    chatBox.scrollTop=chatBox.scrollHeight;

    try{

        let data;
        
        // ================= File Upload =================

        if(file){

    // Show selected file in chat
    const fileMsg = document.createElement("div");
    fileMsg.className = "message user";
    fileMsg.innerText = "📂 " + file.name;
    chatBox.appendChild(fileMsg);

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch("/upload",{
        method:"POST",
        body:formData
    });

    data = await response.json();

    fileInput.value = "";

}

        // ================= Normal Chat =================

        else{

            const response=await fetch("/ask",{

                method:"POST",

                headers:{
                    "Content-Type":"application/json"
                },

                body:JSON.stringify({

                    prompt:prompt,

                    tool:tool

                })

            });

            data=await response.json();

        }

        userInput.value="";

        aiMsg.innerHTML=`
${data.response}

<br><br>

<button class="copyBtn">📋 Copy</button>

<button class="downloadBtn">⬇ Download</button>
`;

        aiMsg.querySelector(".copyBtn").onclick=()=>{

            navigator.clipboard.writeText(data.response);

            alert("Copied!");

        };

        aiMsg.querySelector(".downloadBtn").onclick=()=>{

            downloadResponse(data.response);

        };

    }

    catch(error){

        aiMsg.innerHTML="❌ Server Error";

        console.log(error);

    }

    chatBox.scrollTop=chatBox.scrollHeight;

}

// ================= Events =================

startBtn.addEventListener("click",sendMessage);

userInput.addEventListener("keypress",(e)=>{

    if(e.key==="Enter"){

        sendMessage();

    }

});

clearBtn.addEventListener("click",clearChat);

// ================= Clear Chat =================

function clearChat(){

    chatBox.innerHTML=`
<div class="message ai">

👋 Chat Cleared.

<br><br>

Ask me anything.

</div>
`;

}

// ================= Download =================

// ================= Download =================

function downloadResponse(text){

    const blob = new Blob([text], {
        type: "text/plain"
    });

    const a = document.createElement("a");

    a.href = URL.createObjectURL(blob);

    a.download = "CodeNovaAI_Response.txt";

    document.body.appendChild(a);

    a.click();

    document.body.removeChild(a);

    URL.revokeObjectURL(a.href);

}