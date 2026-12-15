// Clearly identified catalog help when generation fails. No remote calls.
export function guide(q,previous=""){
  const zh=/[\u4e00-\u9fff]/.test(q);
  if(/能做什么|做什么的|主要业务|介绍一下公司|哪些服务|what (do|can) you (do|offer)|who are|about jaford|capabilities|^hi\b|^hello\b|你好/i.test(q)){
    return zh?"Jaford 在新加坡，为科研团队提供材料采购、定制合成、工艺放大、电极加工、软包电池原型开发和材料表征服务，也供应实验室耗材。你现在想找材料、做样品，还是安排测试？":
      "Jaford is based in Singapore. We help research teams source materials, develop custom compounds, scale up processes, fabricate electrodes and prototype pouch cells. We also support characterization and supply lab consumables. What are you working on?";
  }
  if(/钠电|钠离子|软包|扣式|pouch cell|sodium.ion|coin cell/i.test(q+" "+previous)){
    return zh?"我们可以协助筛选正负极材料、加工电极，并把扣式电池方案转成软包原型。你已有材料配方，还是希望从选材开始？":
      "We can help screen electrode materials, prepare electrodes and adapt a coin-cell design for a pouch prototype. Do you already have an electrode formulation?";
  }
  return "";
}
