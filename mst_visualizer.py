import networkx as nx
import matplotlib.pyplot as plt

def draw_graph(G, mst_edges, current_edge=None, pos=None, title="Graph"):
    plt.clf() # Xóa hình cũ
    if pos is None:
        pos = nx.spring_layout(G, seed=42) # Cố định layout để không bị nhảy hình mỗi bước
    
    # Vẽ toàn bộ Graph
    nx.draw_networkx_nodes(G, pos, node_color='lightblue', node_size=600)
    
    # Vẽ tất cả các cạnh với màu nhạt (alpha = 0.3)
    edges = G.edges(data=True)
    nx.draw_networkx_edges(G, pos, edgelist=[(u,v) for u,v,d in edges], alpha=0.3, edge_color='gray')
    
    # Vẽ các cạnh trong cây khung hiện tại với màu xanh
    if mst_edges:
        nx.draw_networkx_edges(G, pos, edgelist=mst_edges, edge_color='green', width=2.5)
        
    # Vẽ cạnh đang được xét ở bước hiện tại (nếu có) bằng nét đứt đỏ
    if current_edge:
        nx.draw_networkx_edges(G, pos, edgelist=[current_edge], edge_color='red', width=3.0, style='dashed')
        
    # Thêm Label cho các đỉnh
    nx.draw_networkx_labels(G, pos, font_weight='bold')
    
    # Thêm Label trọng số cho các cạnh
    edge_labels = {(u, v): d['weight'] for u, v, d in G.edges(data=True)}
    nx.draw_networkx_edge_labels(G, pos, edge_labels=edge_labels)
    
    plt.title(title, fontsize=14)
    plt.axis('off')
    plt.draw()
    plt.pause(0.1) # Dừng 1 chút để màn hình update

class DSU:
    def __init__(self, nodes):
        self.parent = {n: n for n in nodes}
        self.rank = {n: 0 for n in nodes}
        
    def find(self, i):
        if self.parent[i] == i:
            return i
        self.parent[i] = self.find(self.parent[i])
        return self.parent[i]
        
    def unite(self, i, j):
        root_i = self.find(i)
        root_j = self.find(j)
        if root_i != root_j:
            if self.rank[root_i] < self.rank[root_j]:
                self.parent[root_i] = root_j
            elif self.rank[root_i] > self.rank[root_j]:
                self.parent[root_j] = root_i
            else:
                self.parent[root_j] = root_i
                self.rank[root_i] += 1
            return True
        return False

def kruskal(G, pos):
    # Sắp xếp các cạnh tăng dần theo trọng số
    edges = sorted(G.edges(data=True), key=lambda x: x[2]['weight'])
    dsu = DSU(G.nodes())
    mst_edges = []
    total_weight = 0
    
    print("\n--- BẮT ĐẦU VẼ KRUSKAL ---")
    draw_graph(G, mst_edges, pos=pos, title="Thuật toán Kruskal (Bắt đầu)")
    input("=> Nhấn Enter qua Terminal để bắt đầu duyệt tiếp...")
    
    for u, v, data in edges:
        w = data['weight']
        print(f"Kiểm tra cạnh ({u}, {v}) - Trọng số: {w}")
        draw_graph(G, mst_edges, current_edge=(u, v), pos=pos, title=f"Kruskal: Đang xét cạnh ({u}, {v}) - Trọng số: {w}")
        input("=> Nhấn Enter để kết luận chọn/bỏ...")
        
        if dsu.unite(u, v):
            print(f"  -> CHỌN cạnh ({u}, {v})")
            mst_edges.append((u, v))
            total_weight += w
            draw_graph(G, mst_edges, pos=pos, title=f"Kruskal: Đã chọn ({u}, {v})")
            input("=> Nhấn Enter để duyệt bước kế...")
        else:
            print(f"  -> LOẠI BỎ cạnh ({u}, {v}) vì tạo thành chu trình!")
            draw_graph(G, mst_edges, pos=pos, title=f"Kruskal: Bỏ qua ({u}, {v}) (tạo chu trình)")
            input("=> Nhấn Enter để duyệt bước kế...")
            
        if len(mst_edges) == len(G.nodes()) - 1:
            break
            
    print("\n=== KẾT QUẢ KRUSKAL ===")
    print("Các cạnh của cây khung:", mst_edges)
    print("Tổng trọng số:", total_weight)
    draw_graph(G, mst_edges, pos=pos, title=f"Kruskal (KẾT THÚC) - Tổng trọng số: {total_weight}")
    input("\n=> Nhấn Enter để quay lại menu chính...")

def prim(G, pos, start_node):
    nodes = list(G.nodes())
    inMST = {n: False for n in nodes}
    key = {n: float('inf') for n in nodes}
    parent = {n: None for n in nodes}
    
    key[start_node] = 0
    mst_edges = []
    total_weight = 0
    
    print("\n--- BẮT ĐẦU VẼ PRIM ---")
    draw_graph(G, mst_edges, pos=pos, title=f"Thuật toán Prim (Gốc đỉnh {start_node})")
    input("=> Nhấn Enter qua Terminal để bắt đầu duyệt...")
    
    for count in range(len(nodes)):
        # Tìm đỉnh có key min (Tức cạnh có trọng số min nối từ tập Đã Chọn sang Chưa Chọn)
        min_key = float('inf')
        u = None
        for v in nodes:
            if not inMST[v] and key[v] < min_key:
                min_key = key[v]
                u = v
                
        if u is None:
            print("Đồ thị không liên thông!")
            break
            
        inMST[u] = True
        
        # Nếu có node cha thì lưu cạnh vào kết quả
        if parent[u] is not None:
            current_edge = (parent[u], u)
            w = key[u]
            print(f"Đã chọn đỉnh {u} qua cạnh ({parent[u]}, {u}) - Trọng số: {w}")
            
            # Vẽ highlight cạnh đỏ trước khi cho vào tập xanh
            draw_graph(G, mst_edges, current_edge=current_edge, pos=pos, title=f"Prim: Tìm thấy cạnh nhỏ nhất: ({parent[u]}, {u}) : {w}")
            input("=> Nhấn Enter để thêm cạnh vào cây khung...")
            
            mst_edges.append(current_edge)
            total_weight += w
            
            draw_graph(G, mst_edges, pos=pos, title=f"Prim: Đã đưa {u} vào tập được chọn")
            input("=> Nhấn Enter để rà soát trọng số tiếp...")
            
        # Cập nhật mảng key cho các đỉnh kề với u vừa đưa vào tập
        for v in G.neighbors(u):
            weight = G[u][v]['weight']
            if not inMST[v] and weight < key[v]:
                key[v] = weight
                parent[v] = u
                
    print("\n=== KẾT QUẢ PRIM ===")
    print("Các cạnh của cây khung:", mst_edges)
    print("Tổng trọng số:", total_weight)
    draw_graph(G, mst_edges, pos=pos, title=f"Prim (KẾT THÚC) - Tổng trọng số: {total_weight}")
    input("\n=> Nhấn Enter để quay lại menu chính...")

def main():
    print("========================================")
    print("PHẦN MỀM TRỰC QUAN HÓA CÂY KHUNG NHỎ NHẤT")
    print("========================================")
    print("--- 1. NHẬP DỮ LIỆU ---")
    print("1. Nhập ma trận kề")
    print("2. Nhập danh sách cạnh")
    choice = input("Chọn (1 hoặc 2): ")
    
    G = nx.Graph()
    if choice == '1':
        n = int(input("Nhập số lượng đỉnh n: "))
        for i in range(1, n + 1):
            G.add_node(i)
        print(f"Nhập ma trận kề ({n}x{n}), các số cách nhau bởi khoảng trắng (nhập 0 cho không nối):")
        for i in range(1, n + 1):
            row = input().strip().split()
            for j in range(1, n + 1):
                # Vẽ cạnh 1 lần (i < j) vì là đồ thị vô hướng
                w = int(row[j-1])
                if i < j and w != 0:
                    G.add_edge(i, j, weight=w)
                    
    elif choice == '2':
        n = int(input("Nhập số đỉnh n: "))
        for i in range(1, n + 1):
            G.add_node(i)
        m = int(input("Nhập số cạnh m: "))
        print("Nhập các cạnh (u v trọng_số), một dòng 1 cạnh:")
        for _ in range(m):
            u, v, w = map(int, input().strip().split())
            G.add_edge(u, v, weight=w)
    else:
        print("Lựa chọn không hợp lệ, thoát chương trình.")
        return
        
    print("\n[Hệ thống sẽ mở 1 cửa sổ Ảnh. Hãy đặt cửa sổ Ảnh và Terminal cạnh nhau để xem]")
    plt.ion() # Bật chế độ interactive mode của Matplotlib
    plt.figure(figsize=(10,7))
    
    # Tính toán layout toạ độ để màn hình không thay đổi sau mỗi bước vẽ
    pos = nx.spring_layout(G, seed=42) 
    # Hoặc nx.circular_layout(G) nếu thích hình tròn
    
    while True:
        print("\n--- 2. CHỌN THUẬT TOÁN ---")
        print("1. KRUSKAL")
        print("2. PRIM")
        print("0. Thoát")
        alg = input("Lựa chọn (1/2/0): ")
        
        if alg == '1':
            kruskal(G, pos)
        elif alg == '2':
            start = int(input(f"Nhập đỉnh gốc (1 -> {n}): "))
            prim(G, pos, start)
        elif alg == '0':
            plt.close('all')
            break

if __name__ == "__main__":
    main()
