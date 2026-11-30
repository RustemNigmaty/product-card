const STORAGE_KEY = "users";
const app = document.getElementById("app");

const statusElement = document.createElement("div");
const cardsContainer = document.createElement("div");
const controlsContainer = document.createElement("div");
app.append(statusElement, cardsContainer, controlsContainer);

function getUsersFromStorage() {
  const data = localStorage.getItem(STORAGE_KEY);
  if (data) {
    return JSON.parse(data);
  } else {
    return null;
  }
}

function saveUsersToStorage(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchUsersFromServer() {
  getAllCardsBtn.disabled = true;
  deleteAllBtn.disabled = true;
  statusElement.textContent = "Данные загружаются";
  try {
    await delay(2000);
    const response = await fetch("./users.json");
    if (!response.ok) {
      throw new Error("Ошибка при загрузке данных");
    }
    const data = await response.json();
    statusElement.textContent = "";
    return data.users;
  } catch (error) {
    statusElement.textContent = error.message;
    return null;
  } finally {
    getAllCardsBtn.disabled = false;
    deleteAllBtn.disabled = false;
  }
}

function renderUsers(users) {
  if (users.length === 0) {
    statusElement.textContent =
      'Список пользователей пуст. Нажмите "Получить все карточки", чтобы загрузить их';
  }
  cardsContainer.innerHTML = "";
  users.forEach((user) => {
    const card = document.createElement("div");
    card.innerHTML = `
      <h3>${user.name} ${user.surname}</h3>
      <p>Email: ${user.email}</p>
      <p>Возраст: ${user.age}</p>
    `;
    const deleteBtn = document.createElement("button");
    deleteBtn.textContent = "Удалить";
    deleteBtn.addEventListener("click", () => {
      const currentUsers = getUsersFromStorage() || [];
      const updatedUsers = currentUsers.filter((item) => item.id !== user.id);
      saveUsersToStorage(updatedUsers);
      statusElement.textContent = "";
      renderUsers(updatedUsers);
    });
    card.append(deleteBtn);
    cardsContainer.append(card);
  });
}

async function init() {
  const cachedUsers = getUsersFromStorage();
  if (cachedUsers !== null) {
    renderUsers(cachedUsers);
  } else {
    const users = await fetchUsersFromServer();
    if (users !== null) {
      saveUsersToStorage(users);
      renderUsers(users);
    }
  }
}


const deleteAllBtn = document.createElement("button");
controlsContainer.append(deleteAllBtn);
deleteAllBtn.textContent = "Удалить все карточки";
deleteAllBtn.addEventListener("click", () => {
  saveUsersToStorage([]);
  statusElement.textContent = "";
  renderUsers([]);
});

const getAllCardsBtn = document.createElement("button");
controlsContainer.append(getAllCardsBtn);
getAllCardsBtn.textContent = "Получить все карточки";
getAllCardsBtn.addEventListener("click", async () => {
  const currentUsers = getUsersFromStorage() || [];
  const allUsers = await fetchUsersFromServer();
  if (allUsers) {
    if (allUsers.every((user) => currentUsers.some((item) => item.id === user.id))
    ) {
      statusElement.textContent = "Все пользователи уже отображены";
    } else {
      saveUsersToStorage(allUsers);
      renderUsers(allUsers);
    }
  }
});

init();