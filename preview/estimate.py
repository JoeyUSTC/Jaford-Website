"""Generate the offline comparison from preview/compare.mjs, never from customer data."""
import json
import sys
import tiktoken

data = json.load(sys.stdin)
enc = tiktoken.get_encoding("o200k_base")


def tokens(s):
    return len(enc.encode_ordinary(s))


parts = data["parts"]
fixed = tokens("".join(parts))
print("# Ask Jaford · 三语离线对照\n")
print("2026-12-15 · 合成问题。仅运行请求构造并拦截，无付费生成、真实回答、usage 或账单。"
      "两版使用相同的模拟前文，包含特意给定的产品编号，用于隔离检索差异。旧版按原逻辑只留最近四轮。"
      "模型是否理解、误荐、编造或自然追问，逐段均待实测。\n")
print("本地 tiktoken o200k_base 分段实数（含标题）依次为客服指令、业务、产品、案例", *map(tokens, parts),
      "。拼接后", fixed, "。分词跨段合并。仅为模型 token 的代理估计。\n")
print("[标准价格](https://developers.openai.com/api/docs/pricing) 每百万输入 / 输出美元，"
      "GPT-6.3 Astra 和 GPT-6.2 Astra 为 8 / 40，GPT-6.2 Sol 为 2 / 10，GPT-6 Luna 为 0.10 / 0.50。"
      "Sol 在相同 token 假设下为表中 Astra 金额的四分之一。未计缓存或折扣。\n")
print("典型 / 偏高为情景假设。每轮可见回答按 120 / 300 token，Astra 另计推理 480 / 1700，Luna 的 none 按 0。"
      "下一轮只带可见回答。问题按各语种逐条分词。全目录消息封装按每条 5 加每次 10 token 预留。"
      "旧版按实组 JSON 估算，固定列为指令，候选列为加入 items 后的增量，历史替换成假设长度，另预留封装 15。"
      "各段总计基于未舍入金额。\n")
notes = {
    "ar": "首轮旧版无候选，第二轮为 NFPP 材料，第三轮又为空。应先理解客户要避免涂布，只追问电池体系；双面 NFPP 对应 JF-ES-102，80 × 60 mm、价格和到货日都需确认。不能把 P2 的尺寸挪给 NFPP。",
    "zh": "首轮旧版只选中电芯。模拟前文给出编号后，第三轮旧版也能找回 JF-ES-103。已公布 75 × 54 mm，不能承诺 80 × 60 mm。第四轮切换双面 NFPP 应改用 JF-ES-102。数量已知时可直接引导询盘。",
    "en": "首轮旧版找到两款硬碳。第四轮漏了 JF-RC-236。首效实测值 90.94% 对 90.7%，两者参考值均 ≥88%。JF-RC-237 容量 365.7 mAh/g，参考 ≥345；不能保证每批超过 360 或每批首效 90%。价格和周五到货须另确认。"
}
grand = [0, 0]
for lang, note in notes.items():
    records = [r for r in data["records"] if r["lang"] == lang]
    print("## "+lang.upper()+"\n\n"+note+"\n")
    print("|轮|客户原话|关键词版实际候选|全目录版条数|\n|---|---|---|---|")
    for r in records:
        if r["mode"] == "keyword":
            refs = [v["ref"] for v in json.loads(r["input"])["items"]]
            print(f'|{r["turn"]}|{r["question"]}|{", ".join(refs) or "无"}|112|')
    for mode in ("full", "keyword"):
        print("\n### "+("全目录 + Astra" if mode == "full" else "关键词 + Luna")+"\n")
        print("|轮|固定|候选增量|当前问题与历史含封装|计费输出|输入合计|美元|\n|---|---|---|---|---|---|---|")
        for idx, (label, visible, reasoning) in enumerate([("典型",120,480),("偏高",300,1700)]):
            sums = [0]*6
            for r in records:
                if r["mode"] != mode:
                    continue
                inp = r["input"]
                if mode == "full":
                    base, items = fixed, 0
                    dynamic = sum(tokens(m["content"]) if m["role"] == "user" else visible for m in inp)
                    dynamic += 10+5*len(inp)
                    output = visible+reasoning
                    rates = (8,40)
                else:
                    obj = json.loads(inp)
                    obj["items"] = []
                    empty = tokens(json.dumps(obj, ensure_ascii=False, separators=(",",":")))
                    base, items = tokens(r["instructions"]), tokens(inp)-empty
                    dynamic = 15+empty+sum(visible-tokens(m["answer"]) for m in obj["history"])
                    output = visible
                    rates = (0.1,0.5)
                total = base+items+dynamic
                cost = (total*rates[0]+output*rates[1])/1e6
                grand[idx] += cost
                values = [base,items,dynamic,output,total,cost]
                sums = [a+b for a,b in zip(sums,values)]
                print("|"+label+str(r["turn"])+"|"+"|".join(map(str,values[:-1]))+f"|{cost:.7f}|")
            print("|**"+label+"合计**|"+"|".join(map(str,sums[:-1]))+f"|{sums[-1]:.7f}|")
print(f"\n三语各六轮、两版共 36 次的假设费用为 {grand[0]:.5f} / {grand[1]:.5f} 美元。未执行付费请求。")
