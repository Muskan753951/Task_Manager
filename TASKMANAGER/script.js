const STORAGE_KEY='tasks_v2';
let tasks=[], editingId=null;

const listEl=document.getElementById('list');
const addBtn=document.getElementById('addBtn');
const updateBtn=document.getElementById('updateBtn');
const cancelEdit=document.getElementById('cancelEdit');

function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}

function load(){tasks=JSON.parse(localStorage.getItem(STORAGE_KEY)||'[]');render();}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(tasks));}
function clearForm(){document.getElementById('title').value='';document.getElementById('desc').value='';document.getElementById('due').value='';document.getElementById('priority').value='low';}

function addTask(){
  const title=document.getElementById('title').value.trim();
  if(!title)return alert('Add a task title!');
  const due=document.getElementById('due').value||null;
  const desc=document.getElementById('desc').value.trim()||'';
  const priority=document.getElementById('priority').value;
  tasks.unshift({id:uid(),title,desc,due,priority,progress:0,done:false,created:Date.now()});
  save(); clearForm(); render();
}

function startEdit(id){
  const t=tasks.find(x=>x.id===id); if(!t) return;
  editingId=id;
  document.getElementById('title').value=t.title;
  document.getElementById('desc').value=t.desc;
  document.getElementById('due').value=t.due||'';
  document.getElementById('priority').value=t.priority;
  addBtn.style.display='none';
  updateBtn.style.display='inline-block';
  cancelEdit.style.display='inline-block';
}

function saveEdit(){
  if(!editingId) return;
  const t=tasks.find(x=>x.id===editingId); if(!t) return;
  t.title=document.getElementById('title').value.trim()||t.title;
  t.desc=document.getElementById('desc').value.trim()||'';
  t.due=document.getElementById('due').value||null;
  t.priority=document.getElementById('priority').value;
  save(); editingId=null; clearForm();
  addBtn.style.display='inline-block'; updateBtn.style.display='none'; cancelEdit.style.display='none';
  render();
}

function cancelEditing(){editingId=null;clearForm();addBtn.style.display='inline-block';updateBtn.style.display='none';cancelEdit.style.display='none';}

function removeTask(id){if(!confirm('Delete this task?')) return;tasks=tasks.filter(x=>x.id!==id);save();render();}
function toggleDone(id){const t=tasks.find(x=>x.id===id);if(!t)return;t.done=!t.done;if(t.done)t.progress=100;save();render();}
function updateProgress(id,val){const t=tasks.find(x=>x.id===id);if(!t)return;t.progress=Number(val);t.done=t.progress>=100;save();render();}

function render(){
  listEl.innerHTML='';
  if(tasks.length===0){listEl.innerHTML='<div class="card muted">No tasks yet</div>'; updateStats(); return;}
  tasks.forEach(t=>{
    const taskEl=document.createElement('div'); taskEl.className='task card';
    taskEl.innerHTML=`
      <div class="meta">
        <h3>${t.title}${t.done?' ✅':''}</h3>
        <div class="muted">${t.desc||''} ${t.due?('Due '+t.due):''}</div>
        <span class="badge ${t.priority}">${t.priority.charAt(0).toUpperCase()+t.priority.slice(1)}</span>
        <div class="progress"><i style="width:${t.progress}%"></i></div>
      </div>
      <div class="actions">
        <input type="range" min="0" max="100" value="${t.progress}" style="width:120px" oninput="updateProgress('${t.id}',this.value)">
        <button onclick="toggleDone('${t.id}')">${t.done?'Mark Active':'Mark Done'}</button>
        <button onclick="startEdit('${t.id}')">Edit</button>
        <button onclick="removeTask('${t.id}')">Delete</button>
      </div>
    `;
    listEl.appendChild(taskEl);
  });
  updateStats();
}

function updateStats(){
  document.getElementById('total').textContent=tasks.length;
  document.getElementById('completed').textContent=tasks.filter(t=>t.done).length;
  const overall=tasks.length?Math.round(tasks.reduce((s,t)=>s+t.progress,0)/tasks.length):0;
  document.getElementById('overallBar').style.width=overall+'%';
  document.getElementById('overallPct').textContent=overall+'%';
}

addBtn.addEventListener('click',addTask);
updateBtn.addEventListener('click',saveEdit);
cancelEdit.addEventListener('click',cancelEditing);
window.updateProgress=updateProgress;
load();
