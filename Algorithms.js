// Lớp GraphAlgorithms chứa các thuật toán xử lý đồ thị.
// Các hàm ở đây ghi log và bám sát chính xác từng bước được viết trong mst.cpp
class GraphAlgorithms {

    // Hàm chuyển đổi danh sách đỉnh và cạnh của đồ thị dạng mảng thành dạng Danh sách kề (Adjacency List)
    createAdjacencyList(graph) {
        let adj = {};
        graph.nodes.forEach(n => adj[n.id] = []);
        graph.edges.forEach(e => {
            adj[e.u].push({ v: e.v, w: e.weight, edgeId: e.id });
            adj[e.v].push({ v: e.u, w: e.weight, edgeId: e.id });
        });
        return adj;
    }

    // ====== THUẬT TOÁN KRUSKAL (Dựa theo mst.cpp) ======
    buildKruskalSteps(graph) {
        let simulationSteps = [];

        // Sắp xếp danh sách cạnh theo trọng số tăng dần
        let sortedEdges = [...graph.edges].sort((a, b) => a.weight - b.weight);

        // Khởi tạo DSU (Disjoint Set Union) - như make_set() trong C++
        let tree_id = {};
        graph.nodes.forEach(n => tree_id[n.id] = n.id);

        let mstEdgeSet = [];
        let totalWeight = 0;

        function renderData(edges, tId) {
            return `Tree IDs: [${Object.values(tId).join(', ')}]`;
        }

        // Bắt đầu
        simulationSteps.push({
            activeNodes: [], visitedNodes: [], mstEdges: [], activeEdges: [],
            log: `=== Kruskal ===`,
            dataHTML: renderData(sortedEdges, tree_id)
        });

        for (let i = 0; i < sortedEdges.length; i++) {
            let e = sortedEdges[i];
            let u = e.u;
            let v = e.v;

            if (tree_id[u] !== tree_id[v]) {
                // Hợp nhất (Union)
                mstEdgeSet.push(e.id);
                totalWeight += e.weight;

                let old_id = tree_id[v];
                let new_id = tree_id[u];
                Object.keys(tree_id).forEach(k => {
                    if (tree_id[k] === old_id) {
                        tree_id[k] = new_id;
                    }
                });

                // CHON
                simulationSteps.push({
                    activeNodes: [], visitedNodes: [u, v], mstEdges: [...mstEdgeSet], activeEdges: [e.id],
                    log: `Xet canh: ${u} ${v} (${e.weight}) -> CHON`,
                    dataHTML: renderData(sortedEdges, tree_id)
                });
            } else {
                // BO (tao chu trinh)
                simulationSteps.push({
                    activeNodes: [], visitedNodes: [], mstEdges: [...mstEdgeSet], activeEdges: [e.id],
                    log: `Xet canh: ${u} ${v} (${e.weight}) -> BO (tao chu trinh)`,
                    dataHTML: renderData(sortedEdges, tree_id)
                });
            }

            if (mstEdgeSet.length === graph.nodes.length - 1) break;
        }

        // Kết thúc
        if (mstEdgeSet.length === graph.nodes.length - 1) {
            let treeEdges = sortedEdges.filter(e => mstEdgeSet.includes(e.id));
            let treeStr = treeEdges.map(e => `${e.u} ${e.v} (${e.weight})`).join('<br>');
            
            simulationSteps.push({
                activeNodes: [], visitedNodes: graph.nodes.map(n => n.id), mstEdges: [...mstEdgeSet], activeEdges: [],
                log: `MST: ${totalWeight}\nCay khung:\n${treeEdges.map(e => `${e.u} ${e.v} (${e.weight})`).join('\n')}\n===== END =====`,
                dataHTML: `<b style="color:var(--success);">MST: ${totalWeight}</b><br>Cay khung:<br>${treeStr}<br>===== END =====`
            });
        } else {
            simulationSteps.push({
                activeNodes: [], visitedNodes: [], mstEdges: [...mstEdgeSet], activeEdges: [],
                log: `Do thi khong lien thong\n===== END =====`,
                dataHTML: `<b style="color:var(--danger);">Do thi khong lien thong</b>`
            });
        }

        return simulationSteps;
    }

    // ====== THUẬT TOÁN PRIM (Dựa theo mst.cpp) ======
    buildPrimSteps(graph) {
        let adj = this.createAdjacencyList(graph);
        let simulationSteps = [];

        let used = {};
        graph.nodes.forEach(n => used[n.id] = false);

        let mstEdgeSet = [];
        let chosenEdgesInfo = [];
        let totalWeight = 0;
        let n = graph.nodes.length;
        let start = graph.startNodeId;

        // Bắt đầu Prim
        used[start] = true;
        
        function getVisitedArr() {
            return Object.keys(used).filter(k => used[k]).join(', ');
        }

        simulationSteps.push({
            activeNodes: [start], visitedNodes: [start], mstEdges: [], activeEdges: [],
            log: `=== Prim ===`,
            dataHTML: `Tập đỉnh đã duyệt (used): [${getVisitedArr()}]`
        });

        while (mstEdgeSet.length < n - 1) {
            let min_w = Infinity;
            let X = -1;
            let Y = -1;
            let candidateEdgeId = -1;

            // Quét tìm các cạnh thoả mãn điều kiện phá kỷ lục
            for (let i = 0; i < graph.nodes.length; i++) {
                let u = graph.nodes[i].id;
                
                if (used[u]) {
                    for (let it = 0; it < adj[u].length; it++) {
                        let dinhke = adj[u][it].v;
                        let trongso = adj[u][it].w;
                        
                        if (!used[dinhke] && trongso < min_w) {
                            // Chớp nháy cạnh được xét phá kỷ lục min_w
                            simulationSteps.push({
                                activeNodes: [u, dinhke], visitedNodes: Object.keys(used).filter(k=>used[k]).map(Number), mstEdges: [...mstEdgeSet], activeEdges: [adj[u][it].edgeId],
                                log: `  Xet canh: ${u} ${dinhke} (${trongso})`,
                                dataHTML: `Tập đỉnh đã duyệt (used): [${getVisitedArr()}]`
                            });

                            min_w = trongso;
                            X = dinhke;
                            Y = u;
                            candidateEdgeId = adj[u][it].edgeId;
                        }
                    }
                }
            }

            if (X === -1) {
                simulationSteps.push({
                    activeNodes: [], visitedNodes: Object.keys(used).filter(k=>used[k]).map(Number), mstEdges: [...mstEdgeSet], activeEdges: [],
                    log: `Do thi khong lien thong\n===== END =====`,
                    dataHTML: `<b style="color:var(--danger);">Do thi khong lien thong</b>`
                });
                return simulationSteps;
            }

            // CHỌN Cạnh
            simulationSteps.push({
                activeNodes: [], visitedNodes: Object.keys(used).filter(k=>used[k]).map(Number).concat([Number(X)]), mstEdges: [...mstEdgeSet, candidateEdgeId], activeEdges: [],
                log: `--> CHON: ${Y} ${X} (${min_w})`,
                dataHTML: `Tập đỉnh đã duyệt (used): [${getVisitedArr()}, ${X}]`
            });

            mstEdgeSet.push(candidateEdgeId);
            chosenEdgesInfo.push({ u: Y, v: X, w: min_w });
            totalWeight += min_w;
            used[X] = true;
        }

        // Output kết quả
        let treeStr = chosenEdgesInfo.map(e => `${e.u} ${e.v} (${e.w})`).join('<br>');
        let logStr = chosenEdgesInfo.map(e => `${e.u} ${e.v} (${e.w})`).join('\n');

        simulationSteps.push({
            activeNodes: [], visitedNodes: graph.nodes.map(n => n.id), mstEdges: [...mstEdgeSet], activeEdges: [],
            log: `MST: ${totalWeight}\nCay khung:\n${logStr}\n===== END =====`,
            dataHTML: `<b style="color:var(--success);">MST: ${totalWeight}</b><br>Cay khung:<br>${treeStr}<br>===== END =====`
        });

        return simulationSteps;
    }
}
