/**
 * Lớp CanvasRenderer chịu trách nhiệm toàn bộ các vấn đề liên quan đến hiển thị UI, đồ họa.
 * Tách biệt thuật toán tính toán và logic hệ thống khỏi cơ chế vẽ trên màn hình web.
 */
class CanvasRenderer {
    constructor(canvasId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.COLORS = {
            nodeIdle: '#89b4fa', nodeActive: '#f38ba8', nodeVisited: '#a6e3a1',
            nodeStart: '#cba6f7', edgeIdle: '#6c7086', edgeActive: '#f9e2af',
            edgeMst: '#a6e3a1', textLight: '#ffffff', textDark: '#11111b'
        };
    }

    /**
     * Lấy giá trị màu sắc từ biến cục bộ CSS `:root` để đồng bộ Dark/Light mode dễ dàng
     */
    varCSS(name) {
        return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    }

    /**
     * Vẽ một đường thẳng/nối từ điểm p1 -> p2 (Có tuỳ biến nét đứt qua mảng dash)
     */
    drawLine(p1, p2, color, width, dash = []) {
        this.ctx.beginPath();
        this.ctx.moveTo(p1.x, p1.y);
        this.ctx.lineTo(p2.x, p2.y);
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = width;
        this.ctx.setLineDash(dash);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    /**
     * Vẽ chi tiết một hình tròn tương ứng với cái đỉnh (node) bao gồm viền và ID chữ số bên trong
     */
    drawNode(node, color, isStartNode) {
        this.ctx.beginPath();
        this.ctx.arc(node.x, node.y, 18, 0, 2 * Math.PI);
        this.ctx.fillStyle = color;
        this.ctx.fill();
        
        if (isStartNode) {
            this.ctx.lineWidth = 4;
            this.ctx.strokeStyle = this.COLORS.nodeStart;
            this.ctx.stroke();
        } else {
             this.ctx.lineWidth = 2;
             this.ctx.strokeStyle = this.varCSS('--bg-color');
             this.ctx.stroke();
        }

        this.ctx.fillStyle = this.COLORS.textDark;
        this.ctx.font = "bold 14px 'Inter'";
        this.ctx.textAlign = "center";
        this.ctx.textBaseline = "middle";
        this.ctx.fillText(node.label, node.x, node.y);
    }

    /**
     * Vẽ mác chứa nhãn dán Text hiển thị trọng lượng của đoạn thẳng,
     * nhãn này luôn nằm trực tiếp ở trung điểm của đường nối p1 và p2
     */
    drawEdgeWeight(p1, p2, weight) {
        let cx = (p1.x + p2.x) / 2;
        let cy = (p1.y + p2.y) / 2;
        
        this.ctx.fillStyle = this.varCSS('--panel-bg');
        this.ctx.beginPath();
        this.ctx.arc(cx, cy, 12, 0, 2*Math.PI);
        this.ctx.fill();

        this.ctx.fillStyle = this.COLORS.textLight;
        this.ctx.font = "12px monospace";
        this.ctx.textAlign = "center";
        this.ctx.textBaseline = "middle";
        this.ctx.fillText(weight, cx, cy);
    }

    /**
     * Hàm kết dính và kết xuất chung tất cả mọi thông số trạng thái của đồ thị.
     * Tự động duyệt vẽ Cạnh trước -> sau đó vẽ Đỉnh (để các cạnh nằm chìm dưới đỉnh).
     */
    render(graph, simulator, currentMode, pendingEdgeSourceId, mouseX, mouseY) {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        let activeEdges = []; let mstEdges = []; let activeNodes = []; let visitedNodes = [];

        if(simulator.isSimulating && simulator.simulationSteps.length > 0) {
            let step = simulator.simulationSteps[simulator.currentStepIndex];
            activeEdges = step.activeEdges || [];
            mstEdges = step.mstEdges || [];
            activeNodes = step.activeNodes || [];
            visitedNodes = step.visitedNodes || [];
        }

        if (currentMode === 'add_edge' && pendingEdgeSourceId !== null && mouseX !== null) {
            let src = graph.nodes.find(n => n.id === pendingEdgeSourceId);
            if (src) {
                this.drawLine(src, {x: mouseX, y: mouseY}, this.COLORS.edgeIdle, 2, [5, 5]);
            }
        }

        graph.edges.forEach(e => {
            let u = graph.nodes.find(n => n.id === e.u);
            let v = graph.nodes.find(n => n.id === e.v);
            let color = this.COLORS.edgeIdle; let width = 2; let dash = [];

            if (mstEdges.includes(e.id)) { color = this.COLORS.edgeMst; width = 4; }
            else if (activeEdges.includes(e.id)) { color = this.COLORS.edgeActive; width = 3; dash = [8, 4]; }

            this.drawLine(u, v, color, width, dash);
            this.drawEdgeWeight(u, v, e.weight);
        });

        graph.nodes.forEach(n => {
            let color = this.COLORS.nodeIdle;
            if (activeNodes.includes(n.id)) color = this.COLORS.nodeActive;
            else if (visitedNodes.includes(n.id)) color = this.COLORS.nodeVisited;
            this.drawNode(n, color, n.id === graph.startNodeId);
        });
    }
}
