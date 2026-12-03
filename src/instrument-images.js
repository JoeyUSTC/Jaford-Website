// These are the exact photo selections approved in the instrument review.
// Original links are retained for provenance. Pages request local WebP files.
const photo = path => `https://cec.ustc.edu.cn/_upload/article/images/${path}`;

const approvedPhotoSources = {
  C01: photo("cc/02/1b23e6f949ce885c2e819a28277b/63e5bf9c-dc61-482b-8dae-086fab269064.jpg"),
  C02: photo("97/1d/4d2573044a33acbdce17b5872dc0/e4e7c1bc-7e1a-4165-8987-672059b6506e.jpg"),
  C03: photo("d9/7f/6eb76fb4495880429f4133c0c91b/30f4cdf3-25c6-4abe-9004-752905db3c66.jpg"),
  C04: photo("51/d2/d278295e45c882d6f3cfd7e127f1/7d87855e-ea7b-4803-b1ed-28d053dc5444.png"),
  C05: photo("a2/31/058fd7bc4641bd9bd5f66ec5a94d/84335681-c03f-4773-8c36-b3ce4a2871e7.png"),
  C06: photo("84/c8/96a91e0141859506d8c1ca99d5d3/0d092980-9260-47f7-89df-f68d5cbc093e.png"),
  C07: photo("72/33/cc35c2254f8b96763da779c1e86b/f2c4ef4d-c0d7-4e6a-bea9-c84ee80eb071.png"),
  C08: photo("39/5e/9e54f7724d0aa61374ec24a21bcc/a90a34b7-796a-4615-9374-2a2e69753392.png"),
  C09: photo("da/e9/8460d15549b3872024f42646515a/50f4bf4e-c938-476b-8970-8f35090914c7.png"),
  C10: photo("79/80/0fc421294b0cadb31e57b95f57f2/75eb4414-b956-4324-ac13-e71e1724f874.jpg"),
  C11: photo("c5/8a/0843cb974db08fd876ed2777d0ed/f84c0ee8-e609-49e2-873c-27f645e9bc66.jpg"),
  C12: photo("05/e0/8a820f5e4fb98f7470c5ada6af9d/dfa63e03-9a56-4fb3-9a58-481de2b72718.jpg"),
  C13: photo("e7/1a/fe43f5da4a60a600d2bba3b2f575/c587e876-a646-463d-975b-d434ed58f8f7.jpg"),
  C14: photo("27/a2/acf86da64877a4afa0b864913111/3c6091b6-0be1-46e5-89e5-65e300c479d1.png"),
  C15: photo("48/4d/57b9690046a5b341d163347c92a2/3ce5e5b0-318b-48fa-a993-0effcaf7414f.png"),
  C16: photo("8c/80/184ab83c43de881ded5c1e525b61/5c6810d1-681f-4041-b880-cd49771b6d23.jpg"),
  C17: photo("3d/b9/8566477a4b6a95ee52785360c01a/41d05e17-5f32-4046-9fa4-3dc6b3626d5b.jpg"),
  C18: photo("99/55/66521bce47ad86feb13bada6847e/d6574eef-ef72-4484-8002-a6efacee1a53.jpg"),
  C19: photo("08/af/8d3e828044f29ac1e2d62b8c9480/800cb863-6396-4061-bd45-5de4fb616739.jpg"),
  C20: photo("8c/4c/68a5f222463ead06256213806a35/9fde5dc5-d481-4b0d-90c0-e9752500aee4.jpg"),
  C21: photo("bf/13/9d0198dd42e988e6bcf12409d370/25c5c5c2-9c2f-4f2b-955e-d08afa0900bb.jpg"),
  C22: photo("51/59/1994cf7e41f6ac464614ec9d6a49/1cc06ed3-5ab5-494e-8a78-1ca830763617.png"),
  C23: photo("aa/1f/b3a51d104bb4aa4fed205dd13be6/969ed31f-01f2-4ca2-bda7-bedf23e65623.jpg"),
  C24: photo("df/0b/b0f0b18b4332ac482609df1bcb10/3e6bfac1-c838-49b8-8f04-7c8c80a48c7c.jpg"),
  C25: photo("a7/c4/59c6edaf46d0aa800b7cb1e1022b/f6a4147b-0ad0-4d73-8597-a51e341adfcc.jpg"),
  C26: photo("58/4a/d7a988ff4d1b927d321a3cae8d2f/c0a2ec94-f288-4148-8de8-e98fea643ca7.jpg"),
  C27: photo("6b/28/b61e49dc4f21980cf6152addf158/c999a902-9553-40da-b51a-a37bbcbfdc8b.png"),
  C28: photo("10/c4/8fcbb83446f9b715851795536368/dfe3a2e4-9694-4718-8b75-980d0fb0c619.jpg"),
};

// Encoded pixel dimensions, smallest to largest. Source photos smaller than
// a target width are retained at their original dimensions instead of enlarged.
const photoVariantDimensions = {
  C01: [[360, 287], [720, 574], [1080, 861]],
  C02: [[360, 262], [720, 524], [1080, 785]],
  C03: [[360, 255], [720, 509], [1080, 764]],
  C04: [[360, 360], [485, 485]],
  C05: [[360, 240], [720, 480], [1080, 720]],
  C06: [[360, 233], [720, 467], [1080, 700]],
  C07: [[324, 318]],
  C08: [[336, 317]],
  C09: [[360, 280], [720, 560], [1080, 840]],
  C10: [[360, 314], [720, 628], [732, 638]],
  C11: [[360, 251], [720, 503], [1080, 754]],
  C12: [[360, 246], [720, 491], [1080, 737]],
  C13: [[360, 270], [720, 540], [1080, 810]],
  C14: [[360, 270], [720, 540], [1080, 810]],
  C15: [[360, 418], [720, 835], [1080, 1253]],
  C16: [[360, 256], [720, 511], [1080, 767]],
  C17: [[360, 267], [720, 533], [1080, 800]],
  C18: [[360, 284], [720, 569], [1080, 853]],
  C19: [[360, 277], [720, 554], [1080, 830]],
  C20: [[360, 203], [720, 406], [1080, 609]],
  C21: [[360, 239], [720, 479], [1080, 718]],
  C22: [[360, 270], [720, 540], [801, 601]],
  C23: [[360, 243], [720, 486], [1080, 729]],
  C24: [[360, 243], [720, 486], [1080, 728]],
  C25: [[360, 230], [720, 459], [1080, 689]],
  C26: [[360, 261], [720, 521], [1080, 782]],
  C27: [[360, 224], [467, 290]],
  C28: [[360, 256], [720, 512], [1080, 768]],
};

export const instrumentImages = Object.fromEntries(Object.entries(approvedPhotoSources).map(([id, sourceUrl]) => {
  const variants = photoVariantDimensions[id].map(([width, height]) => ({
    src: `images/instruments/${id.toLowerCase()}-${width}.webp`, width, height,
  }));
  return [id, { ...variants[0], sourceUrl, variants }];
}));
