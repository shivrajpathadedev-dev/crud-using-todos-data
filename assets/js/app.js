const cl=console.log;

const completed = document.getElementById("completed");
const title = document.getElementById("title");
const todosform = document.getElementById("todosform");
const userId = document.getElementById("userId");
const todoscontainer = document.getElementById("todoscontainer");
const updbtn = document.getElementById("updbtn");
const addbtn = document.getElementById("addbtn");

const BASE_URL = `https://jsonplaceholder.typicode.com`;
const TODOS_URL = `${BASE_URL}/todos`;

function snackbar(msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon, 
        timer: 2500
    })
}

function creatCards(arr) {
    let result = "";
    for (let i = arr.length - 1; i >= 0; i--) {
        result += `<div class="col-md-4 mb-4" id="${arr[i].id}">
      <div class="glass-card h-100">
        <div class="card-header">
          <h3>${arr[i].title}</h3>
        </div>

        <div class="card-body">
          <p>${arr[i].completed}</p>
    
        </div>

        <div class="card-footer d-flex justify-content-between">
          <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
          <button onclick="onremove(this)" class="btn btn-sm btn-outline-danger">remove</button>
        </div>
      </div>
    </div>`
    }
    todoscontainer.innerHTML = result
}

function fetchtodos() {
    spinner.classList.remove("d-none");
    fetch(TODOS_URL, {
        method: "GET",
        body: null,
        headers: {
            "auth": "token from local storage"
        }
    })
        .then(res => {
            return res.json()
        })
        .then(data => {
            creatCards(data);

        })
        .catch(err => {
            console.log(err);

        })
        .finally(() => {
            spinner.classList.add("d-none");

        })
}

function onsubmithandler(eve) {
    eve.preventDefault();
    let todosObj = {
        title: title.value,
        completed: completed.checked,
        userId: userId.value
    }
    const config = {
        method: "POST",
        body: JSON.stringify(todosObj),
     headers: {
    "Content-Type": "application/json",
    "auth": "token from local storage"
}
    }
    spinner.classList.remove("d-none")

    fetch(TODOS_URL, config)
        .then(res => {
            return res.json();
        })
        .then((data) => {
            todosform.reset();
            let col = document.createElement("div");
            col.className = "col-md-4 mb-4"
            col.id = data.id;
            col.innerHTML = `<div class="glass-card h-100">
        <div class="card-header">
          <h3>${data.title}</h3>
        </div>

        <div class="card-body">
          <p>${data.completed}</p>
        </div>
        <div class="card-footer d-flex justify-content-between">
          <button onclick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
          <button onclick="onremove(this)" class="btn btn-sm btn-outline-danger">remove</button>
        </div>
      </div>`
            todoscontainer.prepend(col);
            snackbar("The todo is added succesfully", "success")
        })
        .catch(err => {
            console.log(err)
        })
        .finally(() => {
            spinner.classList.add("d-none")
        })
}
fetchtodos();

//remove
function onremove(eve) {
    let remove_id = eve.closest(".col-md-4").id;

    let getconfirm = confirm(`Are you want to remove`);
    if (getconfirm) {
        let REMOVE_URL = `${BASE_URL}/todos/${remove_id}`;
        fetch(REMOVE_URL, {
            method: "DELETE",
            body: null,
           headers: {
    "Content-Type": "application/json",
    "auth": "token from local storage"
}
        })
            .then(res => {
                return res.json()
            })
            .then(data => {
                eve.closest(".col-md-4").remove();
                snackbar("The todos is removed succesfully", "success")
            })
            .catch(err => {
                cl(err);
            })
            .finally(() => {
                spinner.classList.add("d-none");
            })

    }
}

//edit
function onEdit(eve) {
    let Edit_id = eve.closest(".col-md-4").id;

    localStorage.setItem("Edit_id", Edit_id);
    let EDIT_URL = `${BASE_URL}/todos/${Edit_id}`;
    fetch(EDIT_URL, {
        method: "GET",
        body: null,
        headers: {
    "Content-Type": "application/json",
    "auth": "token from local storage"
}
    })
        .then((res) => {
            if (res.ok) {
                return res.json()
            }
        })
        .then((data) => {
            title.value = data.title;
            completed.checked = data.completed;
            userId.value = data.userId;
            addbtn.classList.add("d-none");
            updbtn.classList.remove("d-none");
        })
        .catch(err => {
            cl(err)
        })
        .finally(() => {
            spinner.classList.add("d-none");
        })
}

function onupdatepost(eve) {
    let UPDATE_ID = localStorage.getItem("Edit_id");
    cl(UPDATE_ID)
    // localStorage.removeItem("Edit_id");
    let UPDATE_OBJ = {
        title: title.value,
        completed: completed.checked,
        userId: userId.value,
        id: UPDATE_ID
    }
    cl(UPDATE_OBJ)
    
    let update_url = `${BASE_URL}/todos/${UPDATE_ID}`;
    spinner.classList.remove("d-none");
    fetch(update_url, {
        method: "PATCH",
        body: JSON.stringify(UPDATE_OBJ),
       headers: {
    "Content-Type": "application/json",
    "auth": "token from local storage"
}
    }).then((res) => {
        if (res.ok) {
            return res.json();
        }
    })
    .then((data) => {
            // let col = document.getElementById(data.id);
            // let h3 = col.querySelector(".card-header h3");
            // let p = col.querySelector(".card-body p");
            // h3.innerText = data.title;
            // p.innerText = data.completed;
            let col=document.getElementById(UPDATE_ID);
            col.querySelector('.card-header h3').innerText=data.title,
            col.querySelector('.card-body p').innerText=data.completed

            addbtn.classList.remove("d-none");
            updbtn.classList.add("d-none");
            todosform.reset()
            snackbar("The todos is updated succesfully", "success");
        }).catch((err) => {
            cl(err)
        })
        .finally(() => {
            spinner.classList.add("d-none");
        })
}


updbtn.addEventListener("click", onupdatepost)
todosform.addEventListener("submit", onsubmithandler);