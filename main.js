const graph = new GraphData();
const renderer = new CanvasRenderer('graphCanvas');
const algorithms = new GraphAlgorithms();

const simulator = {
    isSimulating: false,
    simulationSteps: [],
    currentStepIndex: 0,
    playInterval: null
};

let currentMode = 'add_node';
let pendingEdgeSourceId = null;

const instructionBox = document.getElementById('instruction');
const logger = document.getElementById('logger');
const dataDisplay = document.getElementById('data-display');
const btnStart = document.getElementById('btn-start');
const btnStep = document.getElementById('btn-step');
const modal = document.getElementById('import-modal');
const canvas = renderer.canvas;

function resizeCanvas() {
    canvas.width = canvas.parentElement.clientWidth;
    canvas.height = canvas.parentElement.clientHeight;
    triggerDraw();
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function triggerDraw(mouseX = null, mouseY = null) {
    requestAnimationFrame(() => {
        renderer.render(graph, simulator, currentMode, pendingEdgeSourceId, mouseX, mouseY);
    });
}

document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        if(simulator.isSimulating) stopSimulation();
        document.querySelectorAll('.mode-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        currentMode = e.target.getAttribute('data-mode');
        pendingEdgeSourceId = null;
        updateInstruction();
        triggerDraw();
    });
});

function updateInstruction() {
    const msgs = {
        'add_node': 'Chế độ: <b>Thêm Đỉnh</b> (Click vùng trống để tạo đỉnh)',
        'remove_node': 'Chế độ: <b>Xóa Đỉnh</b> (Click vào đỉnh để xóa)',
        'add_edge': 'Chế độ: <b>Thêm Cạnh</b> (Click nối 2 đỉnh, nhập trọng số)',
        'remove_edge': 'Chế độ: <b>Xóa Cạnh</b> (Click vào cạnh để cắt)',
        'select_start': 'Chế độ: <b>Chọn Đỉnh Gốc</b> (Bắt buộc cho BFS, Prim)'
    };
    instructionBox.innerHTML = msgs[currentMode];
}

document.getElementById('btn-clear-graph').addEventListener('click', () => {
    if(confirm("Bạn có chắc chắn muốn xóa toàn bộ đồ thị?")) {
        stopSimulation();
        graph.clear();
        log('Đã xóa toàn bộ đồ thị.');
        updateDataDisplay('Trống');
        triggerDraw();
    }
});

// IMPORT LOGIC
document.getElementById('btn-import-open').addEventListener('click', () => modal.style.display = 'flex');
document.getElementById('btn-import-cancel').addEventListener('click', () => modal.style.display = 'none');
document.getElementById('btn-import-submit').addEventListener('click', () => {
    let type = document.getElementById('import-type').value;
    let text = document.getElementById('import-text').value.trim();
    if(!text) { alert("Vui lòng nhập nội dung!"); return; }

    stopSimulation();
    graph.clear();
    
    let lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    try {
        if(type === 'matrix') {
            let n = lines.length;
            graph.setupCircularNodes(n, canvas.width, canvas.height);
            for(let i=0; i<n; i++) {
                let parts = lines[i].split(/\s+/);
                for(let j=0; j<parts.length; j++) {
                    let w = parseInt(parts[j]);
                    if(i < j && !isNaN(w) && w !== 0) {
                        graph.addEdge(i+1, j+1, w);
                    }
                }
            }
            log(`Đã nạp Ma Trận Kề (${n} đỉnh).`);
        } else if(type === 'edgelist') {
            let maxN = 0;
            let edgesData = [];
            for(let l of lines) {
                let parts = l.split(/\s+/);
                if(parts.length >= 2) {
                    let u = parseInt(parts[0]), v = parseInt(parts[1]);
                    if(!isNaN(u) && u > maxN) maxN = u;
                    if(!isNaN(v) && v > maxN) maxN = v;
                    let w = parts.length >= 3 ? parseInt(parts[2]) : 1;
                    edgesData.push({u, v, w});
                }
            }
            graph.setupCircularNodes(maxN, canvas.width, canvas.height);
            edgesData.forEach(e => graph.addEdge(e.u, e.v, e.w));
            log(`Đã nạp Danh sách Cạnh (${maxN} đỉnh, ${edgesData.length} cạnh).`);
        }
    } catch(e) {
        alert("Dữ liệu nhập không hợp lệ!");
    }
    
    modal.style.display = 'none';
    document.getElementById('import-text').value = "";
    updateDataDisplay('Trống');
    triggerDraw();
});

document.getElementById('btn-load-predefined').addEventListener('click', () => {
    let graphType = document.getElementById('predefined-select').value;
    if (graphType === 'none') {
        alert("Vui lòng chọn một đồ thị mẫu!");
        return;
    }
    
    stopSimulation();
    graph.clear();
    
    let edges = [];
    let numNodes = 0;

    switch (graphType) {
        case 'graph1':
            numNodes = 5;
            edges = [
                {u: 1, v: 2, w: 2}, {u: 1, v: 4, w: 6},
                {u: 2, v: 3, w: 3}, {u: 2, v: 4, w: 8}, {u: 2, v: 5, w: 5},
                {u: 3, v: 5, w: 7},
                {u: 4, v: 5, w: 9}
            ];
            break;
        case 'graph2':
            numNodes = 7;
            edges = [
                {u: 1, v: 2, w: 2}, {u: 1, v: 3, w: 4}, {u: 1, v: 4, w: 1},
                {u: 2, v: 4, w: 3}, {u: 2, v: 5, w: 10},
                {u: 3, v: 4, w: 2}, {u: 3, v: 6, w: 5},
                {u: 4, v: 5, w: 7}, {u: 4, v: 6, w: 8}, {u: 4, v: 7, w: 4},
                {u: 5, v: 7, w: 6},
                {u: 6, v: 7, w: 1}
            ];
            break;
        case 'star':
            numNodes = 6;
            for (let i = 2; i <= 6; i++) {
                edges.push({u: 1, v: i, w: Math.floor(Math.random() * 10) + 1});
            }
            break;
        case 'cycle':
            numNodes = 5;
            for (let i = 1; i <= 5; i++) {
                let next = (i % 5) + 1;
                edges.push({u: i, v: next, w: Math.floor(Math.random() * 10) + 1});
            }
            break;
    }

    graph.setupCircularNodes(numNodes, canvas.width, canvas.height);
    edges.forEach(e => graph.addEdge(e.u, e.v, e.w));
    
    log(`Đã tải đồ thị mẫu (${numNodes} đỉnh, ${edges.length} cạnh).`);
    updateDataDisplay('Trống');
    triggerDraw();
});

document.getElementById('btn-reset').addEventListener('click', () => {
    stopSimulation();
    log('Đã reset thuật toán, giữ nguyên cấu trúc đồ thị.');
    updateDataDisplay('Trống');
    triggerDraw();
});

function runAlgorithm() {
    let algo = document.getElementById('algo-select').value;
    simulator.simulationSteps = [];
    logger.innerHTML = "";

    if (graph.nodes.length === 0) {
        log("Đồ thị trống!");
        return false;
    }
    if (algo === 'prim' && graph.startNodeId === null) {
        alert("Vui lòng BẬT 'Chọn Đỉnh Gốc' và click vào 1 đỉnh để làm bắt đầu!");
        log("Lỗi: Yêu cầu đỉnh gốc.");
        return false;
    }

    if (algo === 'kruskal') simulator.simulationSteps = algorithms.buildKruskalSteps(graph);
    else if (algo === 'prim') simulator.simulationSteps = algorithms.buildPrimSteps(graph);
    return true;
}

document.getElementById('btn-start').addEventListener('click', () => {
    if(simulator.isSimulating) {
        clearInterval(simulator.playInterval);
        simulator.playInterval = null;
        btnStart.textContent = "Tiếp tục (Auto)";
    } else {
        if (simulator.simulationSteps.length === 0 || simulator.currentStepIndex >= simulator.simulationSteps.length - 1) {
            if(!runAlgorithm()) return; 
            simulator.currentStepIndex = 0;
        }
        simulator.isSimulating = true;
        btnStart.textContent = "Pause";
        btnStep.disabled = false;
        
        simulator.playInterval = setInterval(() => {
            if(simulator.currentStepIndex < simulator.simulationSteps.length - 1) {
                simulator.currentStepIndex++;
                applyStep(simulator.simulationSteps[simulator.currentStepIndex]);
            } else {
                clearInterval(simulator.playInterval);
                simulator.playInterval = null;
                btnStart.textContent = "Start / Auto";
                log("Thuật toán đã chạy xong mốc cuối.");
            }
        }, 1000);
    }
});

document.getElementById('btn-step').addEventListener('click', () => {
    if(!simulator.isSimulating) {
        if(!runAlgorithm()) return;
        simulator.isSimulating = true;
        simulator.currentStepIndex = 0;
    }
    if(simulator.playInterval) {
        clearInterval(simulator.playInterval);
        simulator.playInterval = null;
        btnStart.textContent = "Tiếp tục (Auto)";
    }
    if(simulator.currentStepIndex < simulator.simulationSteps.length - 1) {
        simulator.currentStepIndex++;
        applyStep(simulator.simulationSteps[simulator.currentStepIndex]);
    }
});

function log(msg) {
    logger.innerHTML += `\n> ${msg}`;
    logger.scrollTop = logger.scrollHeight;
}

function updateDataDisplay(text) {
    dataDisplay.innerHTML = text;
}

function stopSimulation() {
    simulator.isSimulating = false;
    simulator.simulationSteps = [];
    simulator.currentStepIndex = 0;
    if(simulator.playInterval) clearInterval(simulator.playInterval);
    simulator.playInterval = null;
    btnStart.textContent = "Start / Auto";
    btnStep.disabled = true;
}

function applyStep(stepInfo) {
    log(stepInfo.log);
    updateDataDisplay(stepInfo.dataHTML || '...');
    triggerDraw();
}

// GUI Mouse Events
canvas.addEventListener('mousedown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (currentMode === 'add_node') {
        if (!graph.getNodeAt(x, y)) {
            graph.addNode(x, y);
            log(`Đã thêm đỉnh ${graph.nextNodeId - 1}.`);
        }
    } 
    else if (currentMode === 'remove_node') {
        let node = graph.getNodeAt(x, y);
        if (node) {
            graph.removeNode(node.id);
            pendingEdgeSourceId = null;
            log(`Đã xóa đỉnh ${node.id} và các chỉ lân cận.`);
        }
    }
    else if (currentMode === 'add_edge') {
        let node = graph.getNodeAt(x, y);
        if (node) {
            if (pendingEdgeSourceId === null) {
                pendingEdgeSourceId = node.id;
            } else if (pendingEdgeSourceId !== node.id) {
                let weightStr = prompt(`Nhập trọng số cho cạnh (${pendingEdgeSourceId} - ${node.id}):`, "1");
                if(weightStr !== null && !isNaN(weightStr) && weightStr.trim() !== "") {
                    let w = parseInt(weightStr);
                    if(graph.addEdge(pendingEdgeSourceId, node.id, w)) {
                        log(`Thêm cạnh nối ${pendingEdgeSourceId} - ${node.id} với trọng số ${w}.`);
                    } else {
                        log(`Cạnh giữa ${pendingEdgeSourceId} và ${node.id} đã tồn tại!`);
                    }
                }
                pendingEdgeSourceId = null;
            } else {
                pendingEdgeSourceId = null;
            }
        } else {
             pendingEdgeSourceId = null;
        }
    }
    else if (currentMode === 'remove_edge') {
        let edge = graph.getEdgeAt(x, y);
        if (edge) {
            graph.removeEdge(edge.id);
            log(`Đã xóa cạnh nối ${edge.u} - ${edge.v}.`);
        }
    }
    else if (currentMode === 'select_start') {
        let node = graph.getNodeAt(x, y);
        if (node) {
            graph.startNodeId = node.id;
            log(`Đã chọn đỉnh ${graph.startNodeId} làm đỉnh gốc bắt đầu chạy.`);
        }
    }
    
    if(simulator.isSimulating) stopSimulation();
    triggerDraw();
});

canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (currentMode === 'add_edge' && pendingEdgeSourceId !== null) {
        triggerDraw(x, y);
    }
});
