const BASE_URL = "http://127.0.0.1:8001";

const navbarEl = document.querySelectorAll(".navbar a");
const calcScreen = document.getElementById("screen");
const numBtn = document.querySelectorAll(".num-btn");
const clearBtn = document.getElementById("clear-btn");
const sqrBtn = document.getElementById("sqr-btn");
const percentBtn = document.getElementById("percent-btn");
const offBtn = document.getElementById("off-btn");
const dotBtn = document.querySelector(".dot-btn");
const opBtns = document.querySelectorAll(".op-btn");
const equalBtn = document.getElementById("equal-btn");
const operationsList = document.getElementById("operations-list");

let firstNum = "";
let selectOperator = null;
let currentNum = "";
let isOn = true;

navbarEl.forEach(link => {
    link.addEventListener("click", function(e){
        if(this.getAttribute('href')=="#"){
            e.preventDefault();
        }
        navbarEl.forEach(item => item.classList.remove('active'));

        this.classList.add('active')
        if(this.getAttribute("href") === "#operations"){
        fetchCalculations();
}
    })
});

function renderScreen(){
    numBtn.forEach(btn =>{
        btn.addEventListener("click", function(){
            if(!isOn) return;
            const clickedNumber = this.textContent.trim();
            currentNum += clickedNumber;

            updateDisplay();
        });
    });

    opBtns.forEach(btn => {
        btn.addEventListener("click", function(){
            if(!isOn || currentNum === "") return;

            firstNum = currentNum;
            selectOperator = this.textContent.trim();
            currentNum = "";
            updateDisplay();
        });
    });

    dotBtn.addEventListener("click", function(){
        if(!isOn) return;
        if(currentNum.includes(".")) return;

        if(currentNum === "" || currentNum === "Error"){
            currentNum = "0.";
        } else {
            currentNum += ".";
        }
        updateDisplay();
    });
}
function calculatorState(){
   offBtn.addEventListener("click", function(){
        isOn =!isOn;
        calcScreen.classList.toggle("screen-off", !isOn);
        calcScreen.disabled = !isOn;
        offBtn.textContent =isOn ? "OFF" : "ON";

        if(!isOn){
        resetState();
        }
    });
    clearBtn.addEventListener("click", function(){
        if(!isOn) return;
        resetState();
    });

    sqrBtn.addEventListener("click", async function(){
        if(!isOn || currentNum === "") return;
        const num = parseFloat(currentNum);
        if(isNaN(num) || num < 0){
            currentNum = "Error";
            updateDisplay();
            return;
        }
        const result = Math.sqrt(num);
        currentNum = String(result);
        updateDisplay();

        if(selectOperator === null){
            await saveCalculation(`√(${num})`, result);
        }
    });

    percentBtn.addEventListener("click", async function(){
        if(!isOn || currentNum === "") return;
        const num = parseFloat(currentNum);
        if(isNaN(num)) return;

        const result = num / 100;
        currentNum = String(result);
        updateDisplay();

        if(selectOperator === null){
            await saveCalculation(`${num}%`, result);
        }
    });
}
async function fetchCalculations(){
    try{
        const response = await fetch(`${BASE_URL}/calculations`);
        if(!response.ok){
            throw new Error(`HTTP error: ${response.status}`);
        }
        const data = await response.json();
        console.log("Saved PostgreSQL calculations:", data);
        renderOperations(data);
        return data;
    } catch(error){
        console.error("Could not fetch calculations from server:", error);
        return [];
    }
}

async function saveCalculation(expression, result){
    try{
        const response = await fetch(`${BASE_URL}/calculations`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                expression: expression,
                result: String(result)
            })
        });
        if(!response.ok){
            throw new Error(`HTTP error: ${response.status}`);
        }
        const savedData = await response.json();
        console.log("Saved to PostgreSQL:", savedData);
        await fetchCalculations();
        return savedData;
    } catch(error){
        console.error("Could not save calculation to server:", error);
    }
}


async function deleteCalculation(id){
    try{
        const response = await fetch(`${BASE_URL}/calculations/${id}`, {
            method: "DELETE"
        });
        if(!response.ok){
            throw new Error(`HTTP error: ${response.status}`);
        }
        await fetchCalculations();
    } catch(error){
        console.error("Could not delete calculation:", error);
    }
}

function renderOperations(calculations){
    if(!operationsList) return;
    operationsList.innerHTML = "";

    if(calculations.length === 0){
        const empty = document.createElement("li");
        empty.className = "operation-empty";
        empty.textContent = "No saved calculations yet.";
        operationsList.appendChild(empty);
        return;
    }

    calculations.forEach(item => {
        const li = document.createElement("li");
        li.className = "operation-item";

        const info = document.createElement("div");
        info.className = "operation-info";

        const expr = document.createElement("span");
        expr.className = "operation-expr";
        expr.textContent = `${item.expression} = ${item.result}`;

        const time = document.createElement("small");
        time.className = "operation-time";
        time.textContent = new Date(item.created_at).toLocaleString();

        info.appendChild(expr);
        info.appendChild(time);

        const delBtn = document.createElement("button");
        delBtn.className = "delete-btn";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", function(){
            deleteCalculation(item.id);
        });

        li.appendChild(info);
        li.appendChild(delBtn);
        operationsList.appendChild(li);
    });
}

async function calculate(){
    if(firstNum === "" || selectOperator === null || currentNum === "") return;

    const num1 = parseFloat(firstNum);
    const num2 = parseFloat(currentNum);
    const expression = `${firstNum} ${selectOperator} ${currentNum}`;
    let result;

    if(selectOperator === "+"){
        result = num1 + num2;
    } else if(selectOperator === "-"){
        result = num1 - num2;
    } else if(selectOperator === "×"){
        result = num1 * num2;
    } else if(selectOperator === "÷"){
        result = num2 === 0 ? "Error" : num1 / num2;
    }

    currentNum = String(result);
    firstNum = "";
    selectOperator = null;
    updateDisplay();

    if(result !== "Error"){
        await saveCalculation(expression, result);
    }
}

equalBtn.addEventListener("click", async function(){
    if(!isOn) return;
    await calculate();
});


function resetState(){
    firstNum = "";
    selectOperator = null;
    currentNum = "";
    updateDisplay();
}

function updateDisplay(){
    if(selectOperator !==null){
    calcScreen.value = `${firstNum} ${selectOperator} ${currentNum}`;
    } else{
        calcScreen.value =currentNum;
    }
}
renderScreen();
updateDisplay();
calculatorState();
fetchCalculations();