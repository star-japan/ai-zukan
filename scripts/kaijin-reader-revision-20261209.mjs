// 2026-12-09 JST draft; not a publication operation.
// Usage: node scripts/kaijin-reader-revision-20261209.mjs OLD_HTML NEW_HTML
// This tool preserves the 11 inline images and existing source links.
import fs from 'node:fs';
import crypto from 'node:crypto';
function transformKaijin(original){
  function requireOne(s,old){if(s.split(old).length!==2)throw Error("Expected one match: "+old.slice(0,100));}
  const images=h=>Array.from(h.matchAll(/<img\b[^>]*\bsrc="([^"]+)"[^>]*>/gi),m=>m[1]);
  const sourceLinks=h=>Array.from(h.matchAll(/href="(https:[^"]+)"/g),m=>m[1]);
  const oldImages=images(original);
  if(oldImages.length!==11||oldImages.some(x=>!x.startsWith("data:image/")))throw Error("Expected 11 embedded illustrations");
  const old=original.match(/<details class="poe-spoilers">[\s\S]*?<\/details>/)?.[0];
  if(!old)throw Error("Expected old story details");
  function figure(id){const m=Array.from(old.matchAll(/<figure\b[^>]*>[\s\S]*?<\/figure>/g)).find(m=>m[0].includes(`id="${id}"`));if(!m)throw Error("Missing figure "+id);return m[0];}
  const r=(a,b)=>`<ruby>${a}<rt>${b}</rt></ruby>`;
  const p=s=>`<p class="bodytext">${s}</p>`;
  const ch=(n,t,body)=>`<section class="story-chapter" aria-labelledby="kaijin-story-${n}"><h4 id="kaijin-story-${n}">${n}．${t}</h4>${body}</section>`;
  const story=`<section class="digest story-reading" aria-labelledby="kaijin-toc-summary"><h3 id="kaijin-toc-summary" tabindex="-1">物語（結末まで）</h3><p class="subnote">原典の全体の流れを読みやすく七つの場面に整理した独自の再話です。原作の章分けとは異なります。</p>`+
  ch(1,"帰ってきたはずの長男",p(`東京を騒がせているのは、宝石や美術品を狙う${r("怪盗","かいとう")}・二十面相です。ある日、実業家の${r("羽柴壮太郎","はしばそうたろう")}の家に、六個のダイヤモンドを奪うという予告状が届きます。家族は心配しますが、ちょうど十年前に家を出た長男・${r("壮一","そういち")}が帰国するという知らせも届いていました。弟の${r("壮二","そうじ")}は自分も家を守りたいと考え、庭にわなを仕掛けます。`)+p("待ちに待った長男は、写真に写っていた姿とそっくりでした。家族は喜び、父親は息子を信じます。しかし、宝石が消えたとき、その男は自分が本物の壮一ではなく二十面相であると明かします。怪盗は逃げ出し、庭のわなでけがをしますが、警察の捜索をすり抜けます。さらに壮二まで連れ去ってしまうのです。"))+
  ch(2,"小林少年と動き出す仏像",p(`二十面相は、壮二を返す代わりに羽柴家の大切な${r("観世音像","かんぜおんぞう")}を要求します。父親たちは名探偵・${r("明智小五郎","あけちこごろう")}に相談しようとしますが、明智は海外へ出張中です。代わって現れたのは、少年助手の${r("小林芳雄","こばやしよしお")}でした。小林は、仏像を渡すことになったのを利用して怪盗の隠れ家を突き止めようと考えます。`)+p("仏像を運ぶ車が羽柴家を出るころ、壮二は家に戻ります。隠れ家で箱を開けた二十面相は、像が動き出すのを見て驚きます。それは仏像に変装していた小林少年でした。小林は宝石を取り返しますが、脱出しようとしたところで二十面相のわなにかかり、地下室に閉じ込められてしまいます。"))+
  ch(3,"伝書バトが届けた知らせ",figure("kaijin-pigeon-message-scene")+p(`閉じ込められた小林は、助けを呼ぶために${r("伝書","でんしょ")}バトのピッポちゃんに知らせを託します。知らせを受けた警察が隠れ家へ駆けつけ、小林を救い出します。宝石も無事に取り戻しました。ところが、捕まえた老人は怪盗本人ではなく料理人でした。二十面相は警官に変装し、またしても逃れていたのです。`)+p("小林は危険な事件を乗り切ったものの、怪盗との勝負はまだ終わりません。二十面相はさらに大きな計画を進めていました。"))+
  ch(4,"美術城から博物館へ",p(`${r("伊豆","いず")}の城のような屋敷に住む美術収集家・${r("日下部左門","くさかべさもん")}にも、名画を奪うという知らせが届きます。左門は明智小五郎に助けを求めますが、依頼を受けた明智は偽物でした。怪盗は探偵の姿まで借りて、相手の信頼を利用するのです。`)+p("本物の明智が帰国すると、いよいよ二十面相との直接対決が始まります。怪盗は名探偵を閉じ込めようとしますが、計画は失敗します。明智は目先の逮捕を急がず、相手の大きな計画と隠れ家を明らかにしようとします。次の標的は、国立博物館に集められた貴重な美術品です。"))+
  ch(5,"消えた明智と少年探偵団",p("あるとき、明智が連れ去られたという知らせが入ります。小林は師匠の身を心配します。そこへ壮二が訪ねてきます。小林に憧れた壮二は仲間たちと少年探偵団をつくっており、今度は小林と一緒に力になりたいと申し出ます。こうして小林を中心に、少年たちも事件に関わることになります。")+p(`一方、怪盗の仲間に入った${r("赤井寅三","あかいとらぞう")}という男がいました。二十面相はこの男を信じて本当の隠れ家に入れます。しかし、彼が何者であるかは、まだ明かされません。`))+
  ch(6,"二人の館長と正体",figure("kaijin-museum-review-scene")+p("博物館では厳しい警戒が続いていました。そこへ現れた明智は、展示品がいつの間にか偽物にすり替えられていることを明らかにします。驚く関係者の前で、明智は隠れ家に潜り込んだ赤井が自分だったと説明します。連れ去られたのは明智に似た替え玉であり、明智本人は怪盗の仲間に変装していたのです。")+p("明智は盗品の所在を突き止め、警察に盗品の保管と部下の逮捕を依頼していました。そして、目の前にいる博物館長こそ二十面相であることを示します。本物の館長らも現れ、偽の館長の正体が明らかになります。明智は相手の手を押さえて逃走を防ぎ、警察に引き渡します。"))+
  ch(7,"最後に活躍した少年たち",figure("kaijin-boys-waiting-scene")+p("ところが、連行されていた二十面相は博物館の門の外で逃げ出します。その先には、手助けに備えていた小林と少年探偵団の仲間たちがいました。少年たちが逃げる怪盗を取り押さえ、警察は今度こそ二十面相を連行します。")+p("小林は無事な明智を見つけて駆け寄り、明智も少年を抱きしめます。小林の知恵、明智の推理、そして少年たちの協力がつながって、長い対決が決着するのでした。"))+
  `<h4>結末から振り返る読み方</h4>${p("名探偵だけですべてを解決したのではなく、小林と少年たちにもそれぞれの役割があったことが、この物語の魅力です。変装による思い込みが何度も裏返る点にも注目すると、物語の仕掛けが見えてきます。")}</section>`;
  let updated=original.replace(old,story);
  const swaps=[
    ["<title>怪人二十面相｜改訂下書き 2026-11-24</title>","<title>怪人二十面相｜読者向け改訂下書き 2026-12-09</title>"],
    ["改訂下書き · 2026年11月24日<br><span>対峙図の説明・要約の挿絵配置・作者紹介・結末の開閉とまとめを改訂。PC・スマートフォン実表示と完成版の公開承認は未確認です。</span>","読者向け改訂下書き · 2026年12月9日<br><span>既存の挿絵11枚を保全し、物語を結末まで常時表示する七場面構成へ改訂。今回の改訂版の実ブラウザー表示・公開承認は未確認です。</span>"],
    ["短いあらすじ</a>","あらすじ</a>"],
    ["結末を含む要約（開いて読む）</a>","物語（結末まで）</a>"],
    ['<p class="subnote character-image-note">作者の肖像ではありません。</p>',""],
    ["本文・書誌の再確認日：2026年11月22日。","本文・書誌の既往確認日：2026年11月22日。今回の主要場面・書誌・追加した人名の読みの再確認日：2026年12月9日。"],
    ["掲載画像は、原作本文を参考にAIを用いて生成したイメージです。人物の容姿や場面の細部は、特定の版の挿絵・写真・映像と一致するとは限りません。","掲載画像11枚は、原作本文を参考にAIを用いて生成したイメージです。登場人物の姿は作者の肖像ではありません。人物の容姿や場面の細部は、特定の版の挿絵・写真・映像と一致するとは限りません。"]
  ];
  for(const [a,b] of swaps){requireOne(updated,a);updated=updated.replace(a,b);}
  requireOne(updated,"</style>");
  updated=updated.replace("</style>",".story-reading .story-chapter{margin:1.8rem 0;padding-top:.15rem}.story-reading .story-chapter h4{font-size:1.18em;margin:1rem 0 .65rem;line-height:1.5}.story-reading ruby{ruby-position:over}.story-reading .story-figure{margin:1rem auto}.story-reading .bodytext{line-height:1.9}</style>");
  // 2026-12-09: move the existing house illustration to the first story scene.
  const house = updated.match(/<figure class="inline-illustration private-post-digest">[\s\S]*?<\/figure>/)?.[0];
  if (!house) throw Error("Missing existing Hashiba house figure");
  updated = updated.replace(house, "");
  const firstHeading = '<h4 id="kaijin-story-1">1．帰ってきたはずの長男</h4>';
  requireOne(updated, firstHeading);
  updated = updated.replace(firstHeading, firstHeading + house);
  // Keep the consolidated AI illustration credit visible, outside the sources accordion.
  const credit = updated.match(/<p class="subnote">掲載画像11枚は[^<]+<\/p>/)?.[0];
  if (!credit) throw Error("Missing consolidated illustration credit");
  updated = updated.replace(credit, "");
  requireOne(updated, "</details></div></article>");
  updated = updated.replace("</details></div></article>", '</details><section class="editorial" aria-label="挿絵について">'+credit+'</section></div></article>');
  const newImages=images(updated);
  const ids=Array.from(updated.matchAll(/\bid="([^"]+)"/g),m=>m[1]);
  const links=Array.from(updated.matchAll(/href="#([^"]+)"/g),m=>m[1]);
  const qa={
    imagesBefore:oldImages.length,imagesAfter:newImages.length,
    imagesPreservedInOrder:JSON.stringify(oldImages)===JSON.stringify(newImages),
    externalSourceLinksPreserved:JSON.stringify(sourceLinks(original))===JSON.stringify(sourceLinks(updated)),
    storySections:(updated.match(/class="story-chapter"/g)||[]).length,
    remainingDetails:(updated.match(/<details\b/g)||[]).length,
    rubyBefore:(original.match(/<ruby\b/g)||[]).length,rubyAfter:(updated.match(/<ruby\b/g)||[]).length,
    duplicateIds:ids.filter((x,i)=>ids.indexOf(x)!==i),
    missingAnchors:links.filter(x=>!ids.includes(x)),
    noindex:updated.includes('content="noindex,nofollow"'),
    storyVisible:!updated.includes('class="poe-spoilers"'),
    creditVisible:updated.includes('<section class="editorial" aria-label="挿絵について">'),
    firstSceneIllustrated:updated.includes(firstHeading+house),
    imageTagsUnchanged:JSON.stringify(Array.from(original.matchAll(/<img\b[^>]*>/gi),m=>m[0]))===JSON.stringify(Array.from(updated.matchAll(/<img\b[^>]*>/gi),m=>m[0])),
    captionsUnchanged:JSON.stringify(Array.from(original.matchAll(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/gi),m=>m[0]))===JSON.stringify(Array.from(updated.matchAll(/<figcaption\b[^>]*>[\s\S]*?<\/figcaption>/gi),m=>m[0]))
  };
  if(!qa.imagesPreservedInOrder||!qa.externalSourceLinksPreserved||qa.storySections!==7||qa.remainingDetails!==1||qa.duplicateIds.length||qa.missingAnchors.length||!qa.noindex||!qa.storyVisible||!qa.creditVisible||!qa.firstSceneIllustrated||!qa.imageTagsUnchanged||!qa.captionsUnchanged)throw Error(JSON.stringify(qa));
  return {updated,qa};
}
const [input, output] = process.argv.slice(2);
if (!input || !output || input === output) throw Error('Provide different input/output paths');
const bytes=fs.readFileSync(input);
const gitBlob=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
if(gitBlob!=='d7297513b031d3064097c64dd155cfabdf103701') throw Error('Input fixed Git blob is not the 2026-11-24 fixed draft source: '+gitBlob);
const {updated,qa}=transformKaijin(bytes.toString('utf8'));
fs.writeFileSync(output,updated,{encoding:'utf8',flag:'wx'});
console.log(JSON.stringify({...qa,sourceGitBlob:gitBlob,outputSha256:crypto.createHash('sha256').update(updated,'utf8').digest('hex')},null,2));
