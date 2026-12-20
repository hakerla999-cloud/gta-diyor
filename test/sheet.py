import sys
from PIL import Image
# sheet.py out cols w files...
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);I=[Image.open(f).convert('RGB') for f in sys.argv[4:]];h=int(w*I[0].height/I[0].width);R=(len(I)+c-1)//c
S=Image.new('RGB',(c*w,R*h))
for i,m in enumerate(I): S.paste(m.resize((w,h),Image.LANCZOS),(i%c*w,i//c*h))
S.save(o,quality=88)
