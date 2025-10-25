$(function(){
  const STORAGE_KEY = "mobile_todo_tasks_v1";
  let tasks = loadTasks();

  const $taskList = $("#taskList");
  const $taskInput = $("#taskInput");
  const $count = $("#count");
  const $filterBtns = $(".filter-btn");

  function saveTasks(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function loadTasks(){
    const raw = localStorage.getItem(STORAGE_KEY);
    if(!raw) return [];
    try { return JSON.parse(raw) || []; } 
    catch { return []; }
  }

  function uid(){
    return 't' + Date.now() + Math.floor(Math.random()*1000);
  }

  function render(filter="all"){
    $taskList.empty();
    const filtered = tasks.filter(t => {
      if(filter === "active") return !t.completed;
      if(filter === "completed") return t.completed;
      return true;
    });

    if(filtered.length === 0){
      $taskList.append(`<div class="task" style="justify-content:center; color:var(--muted)">No tasks</div>`);
    } else {
      filtered.forEach(task => {
        const $task = $(`
          <div class="task" data-id="${task.id}">
            <div class="check">${task.completed ? '✓' : ''}</div>
            <div class="text"></div>
            <button class="icon edit">✎</button>
            <button class="icon delete">🗑️</button>
          </div>
        `);
        if(task.completed) $task.addClass("completed");
        $task.find(".text").text(task.text);
        $taskList.append($task);
      });
    }
    $count.text(tasks.length);
  }

  // Initial render
  render();

  // Add task
  $("#addForm").on("submit", function(e){
    e.preventDefault();
    const val = $taskInput.val().trim();
    if(!val) return;
    tasks.unshift({ id: uid(), text: val, completed: false });
    saveTasks();
    $taskInput.val("").focus();
    render(currentFilter());
  });

  // Toggle completed
  $taskList.on("click", ".check", function(){
    const id = $(this).closest(".task").data("id");
    const t = tasks.find(x => x.id === id);
    if(!t) return;
    t.completed = !t.completed;
    saveTasks();
    render(currentFilter());
  });

  // Delete task
  $taskList.on("click", ".delete", function(){
    const id = $(this).closest(".task").data("id");
    tasks = tasks.filter(x => x.id !== id);
    saveTasks();
    render(currentFilter());
  });

  // Edit task
  $taskList.on("click", ".edit", function(){
    const $taskEl = $(this).closest(".task");
    const id = $taskEl.data("id");
    const t = tasks.find(x => x.id === id);
    if(!t) return;

    const $input = $(`<input class="edit-input" type="text">`).val(t.text);
    $taskEl.find(".text").replaceWith($input);
    $input.focus().select();

    $input.on("keypress", function(e){
      if(e.which === 13) saveEdit();
    }).on("blur", saveEdit);

    function saveEdit(){
      const newText = $input.val().trim();
      if(!newText){
        tasks = tasks.filter(x => x.id !== id);
      } else {
        t.text = newText;
      }
      saveTasks();
      render(currentFilter());
    }
  });

  // Filters
  $filterBtns.on("click", function(){
    $filterBtns.removeClass("active");
    $(this).addClass("active");
    render(currentFilter());
  });

  function currentFilter(){
    return $(".filter-btn.active").data("filter") || "all";
  }

  // Clear completed
  $(".clear-completed").on("click", function(){
    if(!tasks.some(t => t.completed)) return;
    if(!confirm("Clear all completed tasks?")) return;
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    render(currentFilter());
  });

  // Add sample tasks on first run
  if(tasks.length === 0){
    tasks = [
      { id: uid(), text: "Welcome to your To-Do List!", completed: false },
      { id: uid(), text: "Add, edit, and mark tasks as complete", completed: false }
    ];
    saveTasks();
    render();
  }
});
