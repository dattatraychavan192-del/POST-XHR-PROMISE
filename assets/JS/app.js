let baseUrl = "https://jsonplaceholder.typicode.com/posts";

const cl = console.log;

const postForm = document.getElementById("postForm");
const body = document.getElementById("body");
const title = document.getElementById("title");
const userId = document.getElementById("userId");
const addBtn = document.getElementById("addBtn");
const updateBtn = document.getElementById("updateBtn");
const postContainer = document.getElementById("postContainer");

let postArr = [];

function snackbar(msg, icon) {
  Swal.fire({
    title: msg,
    icon: icon,
    timer: 2000,
  });
}

const spinner = document.getElementById("spinner");

function makeApiCall(methodName, apiUrl, body = null) {
  spinner.classList.remove("d-none");
  return new Promise((resolve, reject) => {
    let xhr = new XMLHttpRequest();
    xhr.open(methodName, apiUrl);
    xhr.setRequestHeader("Content-Type", "application/json");
    xhr.send(body ? JSON.stringify(body) : null);
    xhr.onload = function () {
      if (xhr.status >= 200 && xhr.status <= 299) {
        let res = JSON.parse(xhr.response);
        resolve(res);
      } else {
        reject(xhr);
      }
      spinner.classList.add("d-none");
    };
    xhr.onerror = function () {
      reject(xhr);
    };
  });
}

function fetchPosts(arr) {
  makeApiCall("GET", `${baseUrl}`, null)
    .then((res) => {
      creatCards(res);
      $(function () {
        $('[data-toggle="tooltip"]').tooltip();
      });
    })
    .catch((err) => {
      snackbar("Data not fetch", "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

fetchPosts();

function creatCards(eve) {
  let result = "";
  eve.forEach((ele) => {
    result += `
        <div class="col-md-4 mt-4"  id="${ele.id}">
              <div class="card">
                <div class="card-header" data-toggle="tooltip" data-placement="top" title="${ele.title}"><h2>${ele.title}</h2></div>
                <div class="card-body">
                  <div>${ele.body}</div>
                  <div>${ele.userId}</div>
                </div>
                <div class="card-footer d-flex justify-content-between">
                <button type="button" class="btn bg-light border-primary" onclick="onEdit(this)">
                <i class="fa-solid text-info fa-pen-to-square"></i>
                 </button>
                <button type="button" class="btn bg-light border-danger" onclick="onDelete(this)">
                <i class="fa-solid fa-trash text-danger"></i>
                </button>
                 </div>
             </div>
         </div>`;
  });
  postContainer.innerHTML = result;
}

function onsubmit(eve) {
  eve.preventDefault();

  let newObj = {
    title: title.value,
    body: body.value,
    userId: userId.value,
  };

  makeApiCall("POST", baseUrl, newObj)
    .then((res) => {
      creatSingleCard(res);
      $(function () {
        $('[data-toggle="tooltip"]').tooltip();
      });
    })
    .catch((err) => {
      snackbar("something went wrong", "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

function creatSingleCard(res) {
  let div = document.createElement("div");
  div.className = "col-md-4 mt-4";
  div.id = res.id;

  div.innerHTML = `
    
    <div class="card h-100">
        <div class="card-header" data-toggle="tooltip" data-placement="top" title="${res.title}"><h2>${res.title}</h2></div>
            <div class="card-body">
                <div>${res.body}</div>
                <div>${res.userId}</div>
            </div>
        <div class="card-footer d-flex justify-content-between">
            <button type="button" class="btn bg-light border-primary" onclick="onEdit(this)">
                <i class="fa-solid text-info fa-pen-to-square"></i>
                </button>
                <button type="button" class="btn bg-light border-danger" onclick="onDelete(this)">
                <i class="fa-solid fa-trash text-danger"></i>
             </button>
        </div>
    </div>
    
    `;

  postContainer.prepend(div);
  postForm.reset();
  snackbar(`New post add with ID ${res.id} successfully`, "success");
}

postForm.addEventListener("submit", onsubmit);

function onEdit(ele) {
  let editId = ele.closest(".col-md-4").id;
  localStorage.setItem("editId", editId);

  let editUrl = `${baseUrl}/${editId}`;

  makeApiCall("GET", editUrl, null)
    .then((res) => {
      console.log(res);

      title.value = res.title;
      body.value = res.body;
      userId.value = res.userId;

      addBtn.classList.add("d-none");
      updateBtn.classList.remove("d-none");

      postForm.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });

      console.log("Then finished");
    })
    .catch((err) => {
      console.log(err);
      snackbar("something went wrong", "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

function updateCard(ele) {
  let updateId = localStorage.getItem("editId");

  let updateObj = {
    title: title.value,
    body: body.value,
    userId: userId.value,
  };

  let updateUrl = `${baseUrl}/${updateId}`;

  makeApiCall("PATCH", updateUrl, updateObj)
    .then((res) => {
      let div = document.getElementById(updateId);
      div.className = "col-md-4 mt-4";
      div.id = res.id;

      div.innerHTML = `
    
    <div class="card h-100">
        <div class="card-header" data-toggle="tooltip" data-placement="top" title="${updateObj.title}"><h2>${updateObj.title}</h2></div>
            <div class="card-body">
                <div>${updateObj.body}</div>
                <div>${updateObj.userId}</div>
            </div>
        <div class="card-footer d-flex justify-content-between">
            <button type="button" class="btn bg-light border-primary" onclick="onEdit(this)">
                <i class="fa-solid text-info fa-pen-to-square"></i>
                </button>
                <button type="button" class="btn bg-light border-danger" onclick="onDelete(this)">
                <i class="fa-solid fa-trash text-danger"></i>
             </button>
        </div>
    </div>
    
    `;

      postForm.reset();

      div.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      $(function () {
        $('[data-toggle="tooltip"]').tooltip();
      });
      snackbar("Post update successfully", "success");
    })
    .catch((err) => {
      snackbar("something went wrong", "error");
    })
    .finally(() => {
      spinner.classList.add("d-none");
    });
}

function onDelete(ele) {
  spinner.classList.remove("d-none");

  Swal.fire({
    title: "Are you sure?",
    text: "You want to delete it!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!",
  }).then((result) => {
    if (result.isConfirmed) {
      let deleteId = ele.closest(".col-md-4").id;

      let deleteUrl = `${baseUrl}/${deleteId}`;

      makeApiCall("DELETE", deleteUrl, null)
        .then((res) => {
          document.getElementById(deleteId).remove();
        })
        .catch((err) => {
          snackbar("something went wrong", "error");
        })
        .finally(() => {
          spinner.classList.add("d-none");
        });
      snackbar(`Post delete with ID ${deleteId} successfully`, "success");
    } else {
      spinner.classList.add("d-none");
    }
  });
}
updateBtn.addEventListener("click", updateCard);
