const transactionList = document.getElementById("transaction-list");
const transactionForm = document.getElementById("transaction-form");
const summaryDiv = document.getElementById("summary");

const nameInput = document.getElementById("transaction-name");
const amountInput = document.getElementById("transaction-amount");
const typeInput = document.getElementById("transaction-type");
const categoryInput = document.getElementById("category");

const budgetInput = document.getElementById("budget");
const budgetBtn = document.getElementById("btn-budget");
const filterSelect = document.getElementById("list-filter");

let totalSaved = 0;
let totalSpend = 0;
let budgetLimit = 0;
let transactions = [];
let editSelect = null;
let income = 0;
let expense = 0;
let filterTx = [];

const STORAGE_KEY = "transactionState";
const BUDGET_KEY = "budgetState";

function saveState(){
    localStorage.setItem(STORAGE_KEY,JSON.stringify(transactions));

}

budgetBtn.addEventListener("click",()=>{
    budgetLimit = Number(budgetInput.value);
    renderBudgetSummary();
    localStorage.setItem(BUDGET_KEY,JSON.stringify(budgetLimit));

})




function loadState(){
    const saved = localStorage.getItem(STORAGE_KEY);
    if(saved){
        try{
            const parsed = JSON.parse(saved);
            transactions = Array.isArray(parsed) ? parsed : [];
        }catch{
            localStorage.removeItem(STORAGE_KEY);
            transactions = [];
        }}

    const savedBudget = localStorage.getItem(BUDGET_KEY);
    if(savedBudget){
        const parsedBudget = Number(JSON.parse(savedBudget));
        budgetLimit = Number.isNaN(parsedBudget) ? 0 : parsedBudget;
        if(budgetLimit > 0 ) budgetInput.value = budgetLimit;

    } 
}




transactionForm.addEventListener("submit",(e)=>{
    e.preventDefault();
    const nameValue = nameInput.value;
    const amountValue = Number(amountInput.value);
    const typeValue = typeInput.value;
    const categoryValue = categoryInput.value;

    const newTx = {
        id:Date.now(),
        nameValue,
        amountValue,
        typeValue,
        categoryValue
    };

    transactions.unshift(newTx);
    saveState();
    transactionForm.reset();
    renderList();
    renderBudgetSummary();
});


function renderBudgetSummary(){
    income = 0;
    expense = 0;

    const incomeByReduce = transactions.reduce((acc, curr)=>{
        if(curr.typeValue === "income"){
            return acc + curr.amountValue;
        }
        return acc;
    }, 0);
    const expenseByReduce = transactions.reduce((acc, curr)=>{
        if(curr.typeValue === "expense"){
            return acc + curr.amountValue;
        }
        return acc;
    }, 0);
    // console.log(incomeByReduce, expenseByReduce);

    summaryDiv.innerHTML = ``;
    summaryDiv.innerHTML += `<p>Total Budget: ${budgetLimit}</p>`;
    summaryDiv.innerHTML += `<p>Total Income: ${incomeByReduce}</p>`;
    summaryDiv.innerHTML += `<p>Total Expense: ${expenseByReduce}</p>`;
    summaryDiv.innerHTML += `<p>Total Saved: ${budgetLimit + incomeByReduce - expenseByReduce}</p>`;
}


filterSelect.addEventListener("change",()=>{
    renderList();
});

function makeSelect(options, currentValue){
    const select = document.createElement("select");
    options.forEach((opt)=>{
        const option = document.createElement("option");
        option.value = opt;
        option.textContent = opt;
        if(opt === currentValue) option.selected = true;
        select.appendChild(option);
    });
    return select;
}

function renderList(){
    transactionList.innerHTML = "";
    filterTx = transactions;
    if(filterSelect.value !== "all"){
        filterTx = transactions.filter((tx)=>tx.typeValue===filterSelect.value);
    }
    filterTx.forEach((tx)=>{
        const item = document.createElement("div");

        if(editSelect === tx.id){
            const editName = document.createElement("input");
            editName.type = "text";
            editName.value = tx.nameValue;

            const editAmount = document.createElement("input");
            editAmount.type = "number";
            editAmount.value = tx.amountValue;

            const editType = makeSelect(["expense", "income"], tx.typeValue);

            const editCategory = makeSelect(["food", "bills", "travel", "other"], tx.categoryValue);

            const editSave = document.createElement("button");
            editSave.type = "button";
            editSave.textContent = "Update";
            editSave.addEventListener("click",()=>{
                
                tx.nameValue = editName.value.trim();
                tx.amountValue = Number(editAmount.value);
                tx.typeValue = editType.value;
                tx.categoryValue = editCategory.value;

                editSelect = null;
                saveState();
                renderList();
                renderBudgetSummary();
            })

            const editCancel = document.createElement("button");
            editCancel.type = "button";
            editCancel.textContent = "Cancel"
            editCancel.addEventListener("click",()=>{

                editSelect = null;
                renderList();
            })
            item.append(editName, editAmount, editType, editCategory, editSave, editCancel);
        } else{

            const text = document.createElement("span");
            text.textContent = `${tx.nameValue} ${tx.amountValue} ${tx.typeValue} ${tx.categoryValue} `;
            
            const editBtn = document.createElement('button');
            editBtn.textContent = "Edit";
            editBtn.addEventListener("click",()=>{
                editSelect = tx.id;
                renderList();
            });
            const deleteBtn = document.createElement('button');
            deleteBtn.textContent = "Delete";
            deleteBtn.addEventListener("click",()=>{
                transactions = transactions.filter((t) => t.id !== tx.id);
                saveState();
                renderBudgetSummary();
                renderList();
            })
            item.append(text, editBtn, deleteBtn);
        }

        transactionList.appendChild(item);
    });
}

loadState();
renderList();
renderBudgetSummary();