#include <bits/stdc++.h>
using namespace std;

const int MOD = 1e9 + 7;

int solve(int N) {
    // prev[sum_mod][has_07]: sum_mod∈[0,6], has_07∈{0,1}
    int prev[7][2] = {0};

    // 初始化：第1位（首位，1-9）
    for (int d = 1; d <= 9; ++d) {
        int sm = d % 7;
        int h = (d == 7) ? 1 : 0; // 首位只能是7才含0/7（0不能做首位）
        prev[sm][h] = (prev[sm][h] + 1) % MOD;
    }

    // 递推：第2位到第N位（0-9）
    for (int i = 2; i <= N; ++i) {
        int curr[7][2] = {0};
        for (int sm_prev = 0; sm_prev < 7; ++sm_prev) {
            for (int h_prev = 0; h_prev < 2; ++h_prev) {
                if (prev[sm_prev][h_prev] == 0) continue;
                // 遍历当前位可能的数字
                for (int d = 0; d <= 9; ++d) {
                    int sm_new = (sm_prev + d) % 7;
                    int h_new = h_prev | ((d == 0 || d == 7) ? 1 : 0);
                    curr[sm_new][h_new] = (curr[sm_new][h_new] + prev[sm_prev][h_prev]) % MOD;
                }
            }
        }
        // 滚动更新：当前状态变为下一轮的前状态
        memcpy(prev, curr, sizeof(prev));
    }

    // 答案：N位、和mod7=0、含0/7的数的个数
    return prev[0][1] % MOD;
}

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int T;
    cin >> T;
    while (T--) {
        int N;
        cin >> N;
        cout << solve(N) << '\n';
    }
    return 0;
}