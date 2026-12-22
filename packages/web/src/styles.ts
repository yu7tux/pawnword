export const styles = `
:host{display:block;container-type:inline-size;color:#163832;font:16px/1.5 system-ui,sans-serif}
*{box-sizing:border-box}
main{display:grid;align-items:center;grid-template-columns:1fr 50%;gap:6%;padding:14px 8px 18px}
h1{font:normal clamp(44px,6.5cqw,82px)/.99 Georgia,serif;margin:18px 0 22px;letter-spacing:-.06em}
em{color:#a84323}
p{margin:0 0 24px;max-width:39ch;font-size:clamp(16px,1.8cqw,19px)}
small{font:bold 12px/1.4 system-ui;letter-spacing:.16em;color:#924021;text-transform:uppercase}
button{font:600 15px/1.3 system-ui;color:inherit;background:none;border:1px solid #8d9b8d;border-radius:10px;min-height:44px;padding:10px 14px;cursor:pointer;touch-action:manipulation}
button:disabled{opacity:.52;cursor:default}
button:enabled:hover{background:#e2ead6}
button:focus-visible{outline:3px solid #a43a11;outline-offset:3px;z-index:1}
.primary,.choice{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:16px 20px;font-size:16px;width:100%;margin:12px 0}
.primary{color:#fffdf2;background:#163832;border-color:#163832}
.primary:enabled:hover{background:#295b4a}
b{font-size:21px;line-height:1}
.controls{display:flex;gap:6px;flex-wrap:wrap}
#back{border:0;text-decoration:underline;text-underline-offset:4px;padding-left:0}
[hidden]{display:none!important}
.frame{padding:2.7%;background:#163832;border-radius:4%;box-shadow:0 6px 0 #0a251e,0 18px 28px #16383225}
.board{display:grid;grid-template-columns:repeat(8,1fr);overflow:hidden;border-radius:1.5%;aspect-ratio:1}
.board button{background:#fff2cd;border:none;border-radius:0;min-height:0;padding:0;position:relative;display:grid;place-items:center;color:#385545}
.board button.dark{background:#7ba491;color:#132b26}
.board button:enabled:hover{box-shadow:inset 0 0 0 4px #16383288}
.board button:focus-visible{outline:3px dashed #1229a3;outline-offset:-4px}
.board button.hint{background:#ffd464}
.board button[aria-pressed=true]{background:#ff9c5c;box-shadow:inset 0 0 0 4px #973717}
.board .target:after{content:"";width:31%;height:31%;border-radius:50%;background:#163832;position:absolute}
.board button:disabled{opacity:1}
svg{position:absolute;width:91%;pointer-events:none}
i{position:absolute;left:4%;top:2%;font:bold clamp(9px,1cqw,12px) system-ui}
i.file{inset:auto 4% 1% auto}
#keys{font-size:13px;text-align:center;margin-top:19px;color:#465d51}
#status{margin:16px 0;min-height:52px;font-weight:600}
meter{width:100%;height:14px;accent-color:#1f6549}
@container(max-width:760px){
 main{display:flex;flex-direction:column;gap:18px;max-width:510px;margin:auto}
 section,aside{width:100%}
 h1{font-size:clamp(34px,9cqw,50px);margin:8px 0}
 p{font-size:16px;margin-bottom:12px}
 .choice,.primary{margin:7px 0;padding:12px}
 #status{margin:6px 0;min-height:0}
 .controls button{padding:8px}
 #keys{font-size:12px}
}
@container(max-width:360px){
 main{gap:6px;padding-top:4px}
}
`
