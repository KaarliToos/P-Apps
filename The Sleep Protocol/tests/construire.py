# version Claude (sleep.html) -> version web : balises d'installation et mode hors connexion
import hashlib,re,sys
h=open(sys.argv[1]).read();D=sys.argv[2]
o=open(D+'/index.html').read();a=o.index('<link rel="manifest"');head=o[a:o.index('<link rel="preconnect"')]
assert h.count('<link rel="preconnect"')==1
v=h.replace('<link rel="preconnect"',head+'<link rel="preconnect"',1).replace('</body>',"<script>if('serviceWorker' in navigator)addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});</script>\n</body>",1)
open(D+'/index.html','w').write(v)
s=open(D+'/sw.js').read();open(D+'/sw.js','w').write(re.sub(r"sleep-t3-[0-9a-f]{8}",'sleep-t3-'+hashlib.sha256(v.encode()).hexdigest()[:8],s,count=1))
