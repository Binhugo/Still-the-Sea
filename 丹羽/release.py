"""Build the Chinese-language stand-alone distribution from local files."""
from pathlib import Path
import subprocess
import zipfile

base=Path(__file__).resolve().parent
subprocess.run(['node','build.cjs'],cwd=base,check=True)
game=base.parent/'海未平.html'
assets=[game,base/'试玩说明.txt',base.parent/'three.LICENSE']
code=game.read_text(encoding='utf-8')
assert '<script src=' not in code and 'function beginLook()' in code
assert 'function castStone(' in code and 'function tuneResolution(' in code
bundle=base.parent/'海未平-Still-the-Sea.zip'
with zipfile.ZipFile(bundle,'w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for item in assets:
        z.write(item,arcname=item.name)
with zipfile.ZipFile(bundle,'r') as z:
    assert z.testzip() is None
    for item in assets:
        assert z.read(item.name)==item.read_bytes()
    test=base/'测试记录'/'离线解压'
    test.mkdir(exist_ok=True,parents=True)
    for item in assets:
        (test/item.name).write_bytes(z.read(item.name))
    print(z.namelist(),bundle.stat().st_size)
