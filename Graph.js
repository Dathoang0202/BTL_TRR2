/**
 * Lớp GraphData chịu trách nhiệm lưu trữ cấu trúc dữ liệu đồ thị, 
 * quản lý danh sách các đỉnh (nodes), các cạnh (edges) và điểm bắt đầu thuật toán.
 */
class GraphData {
    constructor() {
        this.nodes = [];
        this.edges = [];
        this.nextNodeId = 1;
        this.nextEdgeId = 1;
        this.startNodeId = null;
    }

    /**
     * Làm sạch toàn bộ dữ liệu đồ thị, đưa về trạng thái trống ban đầu
     */
    clear() {
        this.nodes = [];
        this.edges = [];
        this.nextNodeId = 1;
        this.nextEdgeId = 1;
        this.startNodeId = null;
    }

    /**
     * Thêm một đỉnh mới vào đồ thị tại tọa độ (x, y) trên Canvas
     */
    addNode(x, y) {
        this.nodes.push({ id: this.nextNodeId, x, y, label: this.nextNodeId.toString() });
        this.nextNodeId++;
    }

    /**
     * Xóa một đỉnh theo ID, đồng thời xóa luôn các cạnh liên kết với đỉnh đó
     */
    removeNode(id) {
        this.edges = this.edges.filter(edge => edge.u !== id && edge.v !== id);
        this.nodes = this.nodes.filter(n => n.id !== id);
        if(this.startNodeId === id) this.startNodeId = null;
    }

    /**
     * Thêm một cạnh nối giữa u và v với trọng số weight (không cho phép thêm cạnh trùng)
     */
    addEdge(u, v, weight) {
        let exists = this.edges.find(e => (e.u === u && e.v === v) || (e.v === u && e.u === v));
        if(!exists) {
            this.edges.push({ id: this.nextEdgeId++, u, v, weight });
            return true;
        }
        return false;
    }

    /**
     * Xóa một cạnh khỏi đồ thị theo ID 
     */
    removeEdge(id) {
        this.edges = this.edges.filter(e => e.id !== id);
    }

    /**
     * Hàm hỗ trợ tự động vẽ đồ thị N đỉnh xếp thành hình tròn xung quanh tâm Canvas
     * (thường được dùng khi nạp dữ liệu bằng Ma trận kề / Text)
     */
    setupCircularNodes(n, canvasWidth, canvasHeight) {
        this.nextNodeId = 1;
        let cx = canvasWidth / 2;
        let cy = canvasHeight / 2;
        let r = Math.min(cx, cy) - 50;
        if(r < 50) r = 50;
        for(let i=1; i<=n; i++) {
            let angle = (i-1) * (2*Math.PI/n) - Math.PI/2;
            this.nodes.push({ id: i, x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle), label: i.toString() });
            this.nextNodeId++;
        }
    }

    distance(p1, p2) {
        return Math.hypot(p1.x - p2.x, p1.y - p2.y);
    }

    /**
     * Tính toán khoảng cách đại số giữa một điểm p đến đoạn thẳng (v, w)
     * Dùng để detect lúc người dùng nhấp chuột vào quanh thân một đoạn thẳng (cạnh)
     */
    distToSegment(p, v, w) {
        let l2 = this.distance(v, w);
        if (l2 == 0) return this.distance(p, v);
        l2 = l2 * l2;
        let t = ((p.x - v.x) * (w.x - v.x) + (p.y - v.y) * (w.y - v.y)) / l2;
        t = Math.max(0, Math.min(1, t));
        return this.distance(p, { x: v.x + t * (w.x - v.x), y: v.y + t * (w.y - v.y) });
    }

    /**
     * Tìm đỉnh đang nằm gọn tại vùng tọa độ x, y người dùng vừa click vào
     */
    getNodeAt(x, y) {
        return this.nodes.find(n => this.distance(n, {x, y}) <= 20);
    }

    /**
     * Tìm cạnh nằm ở một vùng lân cận vị trí x, y con trỏ chuột
     */
    getEdgeAt(x, y) {
        for(let e of this.edges) {
            let u = this.nodes.find(n => n.id === e.u);
            let v = this.nodes.find(n => n.id === e.v);
            if(u && v) {
                if (this.distToSegment({x, y}, u, v) <= 10) return e;
            }
        }
        return null;
    }
}
