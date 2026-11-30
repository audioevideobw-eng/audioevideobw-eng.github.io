import glob,sys
from PIL import Image
fs=sorted(glob.glob('/tmp/reel/q*.jpg'),key=lambda f:float(f.split('/q')[-1][:-4]))
ims=[Image.open(f).resize((216,384)) for f in fs];S=Image.new('RGB',(216*len(ims),384),'white')
[S.paste(im,(i*216,0)) for i,im in enumerate(ims)];S.save(sys.argv[1],quality=80)
