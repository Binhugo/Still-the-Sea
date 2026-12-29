const fs=require('fs')
fs.writeFileSync('精卫填海-寒海.html',fs.readFileSync('index.html','utf8').replace('<script src="../three.min.js"></script>',()=>'<script>'+fs.readFileSync('../three.min.js','utf8')+'</script>'))

