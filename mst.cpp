#include<bits/stdc++.h>
using namespace std;

// ===== KRUSKAL =====
struct edge{
    int u, v, w;
};

const int maxn=1005;
int n,m;
int parent[maxn], siz[maxn];
vector<edge> canh;

void make_set(){
    for(int i=1; i<=n; i++){
        parent[i]=i;
        siz[i]=1;
    }
}

int find(int v){
    if(v==parent[v]) return v;
    return parent[v] = find(parent[v]);
}

bool Union (int a, int b){
    a = find(a);
    b = find(b);
    if(a==b) return false;
    if(siz[a] < siz[b]) swap(a,b);
    parent[b]=a;
    siz[a]+=siz[b];
    return true;
}

bool cmp(edge a, edge b){
    return a.w < b.w;   
}

void kruskal(){
    vector<edge> mst;
    int d=0;

    sort(canh.begin(), canh.end(), cmp);

    cout << "=== Kruskal ===\n";

    for(int i=0; i<m; i++){
        edge e = canh[i];

        cout << "Xet canh: " << e.u << " " << e.v << " (" << e.w << ") -> ";

        if(Union(e.u, e.v)){
            cout << "CHON\n";
            mst.push_back(e);
            d+= e.w;
        } else {
            cout << "BO (tao chu trinh)\n";
        }

        if(mst.size()==n-1) break;
    }

    if(mst.size()== n-1){
        cout << "MST: " << d <<"\n";
        cout <<"Cay khung: \n";
        for(auto c : mst){
            cout << c.u <<" " << c.v <<" (" << c.w <<")";
            cout << endl;
        }
        
    } else {
        cout << "Do thi khong lien thong\n";
    }
    cout << "===== END =====" <<"\n\n\n";
}

// ===== PRIM =====
struct canh2{
    int x,y,w;
};

bool used[maxn];
vector<pair<int,int>> adj[maxn];

void prim(int u){
    vector<canh2> mst;
    int d=0;
    used[u]=true;

    cout << "=== Prim ===\n";

    while(mst.size() < n-1){
        int min_w = INT_MAX;
        int X=-1, Y=-1;

        for(int i=1; i<=n; i++){
            if(used[i]){
                for(pair<int,int> it : adj[i]){
                    int dinhke = it.first, trongso= it.second;
                    if(!used[dinhke] && trongso < min_w){
                    cout << "  Xet canh: " << i << " " << dinhke << " (" << trongso << ")";
                    cout << endl;

                    min_w = trongso;
                    X = dinhke;
                    Y = i;   
                    }
                }
            }
        }

        if(X==-1){
            cout << "Do thi khong lien thong\n";
            return;
        }

        cout << "--> CHON: " << Y << " " << X << " (" << min_w << ")\n\n";

        mst.push_back({X,Y,min_w});
        d+=min_w;
        used[X]=true;
    }

    cout << "MST: " << d <<"\n";
    cout << "Cay khung: \n";
    for(auto c: mst){
        cout << c.x <<" " << c.y <<" (" << c.w <<")";
        cout << endl;
    }
    cout << "===== END =====" <<"\n\n\n";
}


void input(){
    cout << "So dinh: ";
    cin >> n;
    cout << "So canh: ";
    cin >> m;
    for(int i=0; i<m; i++){
        int x,y,w;
        cin >> x >> y >> w;

        canh.push_back({x,y,w});
        adj[x].push_back({y,w});
        adj[y].push_back({x,w});
    }
}


int main(){
    input();
	
	while(true){
    int choice;
	
    cout << "Chon thuat toan:\n";
	cout << "0. Thoat game\n";
    cout << "1. Kruskal\n2. Prim\n";
    
    cout << "Chon: ";
    cin >> choice;
	if(choice == 0) break;
    else if(choice == 1){
        make_set();
        kruskal();
    }
    else if(choice == 2){
        memset(used, false, sizeof(used));
        int start;
        cout << "Nhap dinh bat dau: ";
        cin >> start;
        prim(start);
    }
}

    return 0;
}