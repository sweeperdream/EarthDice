"""Compile the small offline atlas used by Earth Dice.

Run from the repository root. Input zips are public geodata, not user files.
See DATA.md for licensing, definitions and approximations.
"""
import io,zipfile,struct,math,json,base64,hashlib
if __package__:
    from . import place_names as labels
else:
    import place_names as labels
from pathlib import Path
def readfile(file,ext):
    with zipfile.ZipFile('raw/'+file+'.zip') as z:
        name=next(n for n in z.namelist() if n.lower().endswith('.'+ext))
        return z.read(name)
def attrs(file,selected=None):
    b=readfile(file,'dbf');num,start,step=struct.unpack_from('<IHH',b,4);fields=[];offset=1
    for idx in range(32,start-1,32):
        name=b[idx:idx+11].split(b'\0')[0].decode().lower();ln=b[idx+16]
        if not selected or name in selected:fields.append((name,offset,ln))
        offset+=ln
    for r in range(start,start+step*num,step):
        yield {nm:b[r+i:r+i+ln].strip(b'\x00 ').decode('utf-8','replace') for nm,i,ln in fields}
def shapes(file):
    b=readfile(file,'shp')
    idx=100
    while idx+8<len(b):
        j=idx+8;idx=j+struct.unpack_from('>I',b,idx+4)[0]*2
        t=struct.unpack_from('<I',b,j)[0]
        if t==1:yield struct.unpack_from('<dd',b,j+4);continue
        if t==0:yield [];continue
        assert t in (5,15,25), t
        n,l=struct.unpack_from('<II',b,j+36)
        bounds=list(struct.unpack_from('<%dI'%n,b,j+44))+[l];s=j+44+n*4
        pts=struct.unpack_from('<%dd'%(l*2),b,s)
        yield [list(zip(pts[a*2:bb*2:2],pts[a*2+1:bb*2:2])) for a,bb in zip(bounds,bounds[1:])]
import numpy as np
from PIL import Image
def smod_rows():
    """Decode one row of 256 km tiles per pass instead of loading 650 million cells."""
    tif=readfile('settlement','tif')
    with Image.open(io.BytesIO(tif)) as image:
        w,h=image.size;tags=image.tag_v2
        assert (w,h)==(36082,18000) and tags[322]==tags[323]==256 and tags[259]==5 and tags[317]==1
        offsets,counts=tags[324],tags[325]
    entries=[(256,4,256),(257,4,256),(258,3,16),(259,3,5),(262,3,1),(273,4,0),(277,3,1),(278,4,256),(279,4,0),(339,3,2)]
    headlen=8+2+12*len(entries)+4
    header=b'II*\0'+struct.pack('<IH',8,len(entries))+b''.join(struct.pack('<HHII',key,typ,1,headlen if key==273 else num)for key,typ,num in entries)+bytes(4)
    nx=math.ceil(w/256)
    for j in range(math.ceil(h/256)):
        stripe=np.zeros((256,nx*256),dtype=np.uint8);cache={}
        for i in range(nx):
            key=j*nx+i;m=offsets[key];size=counts[key];tile=tif[m:m+size]
            if tile not in cache:
                block=header[:114]+struct.pack('<I',size)+header[118:]+tile
                with Image.open(io.BytesIO(block)) as im:arr=np.asarray(im)
                cache[tile]=np.maximum(arr,0).astype(np.uint8)
            stripe[:,256*i:256*i+256]=cache[tile]
        yield stripe

def settlement():
    # SMOD 2020, Mollweide 1km grid. Each output block covers 8x8 km.
    rows=[]
    Image.MAX_IMAGE_PIXELS=None  # fixed, hash-checked archive from JRC
    for s in smod_rows():
        blocks=s.reshape(32,8,-1,8)
        counts=[(blocks>=v).sum(axis=(1,3)) for v in (12,13,23)]
        zone=np.zeros(counts[0].shape,np.uint8)
        zone[counts[0]>=4]=1
        zone[counts[1]>=1]=2
        zone[counts[1]>=8]=3
        zone[counts[2]>=8]=4
        rows.append(zone)
    return np.concatenate(rows)[:2250]

def pack(arr):
    """Row-major runs, each (exclusive pixel end, class id) as two little-endian uint16."""
    h,w=arr.shape; spans=[]
    for row in arr:
        ends=np.r_[np.flatnonzero(row[1:]!=row[:-1])+1,w]
        spans.append(np.column_stack((ends,row[ends-1])).astype('<u2').tobytes())
    raw=b''.join(spans)
    print('grid',w,h,len(raw),flush=True)
    return [w,h,base64.b64encode(raw).decode('ascii')]
def rings(name):
    for obj in shapes(name):
        for r in obj: yield r
def crossings(geometry,density):
    # Sample polygon interiors at the cell centre. Even/odd crossings retain holes.
    w=360*density;h=w//2
    for ring in geometry:
        if len(ring)<3: continue
        p=np.array(ring)
        x=(p[:,0]+180)*density
        y=(90-p[:,1])*density
        a,b=y[:-1],y[1:]
        lo=np.ceil(np.minimum(a,b)-0.5).astype(np.int32).clip(0,h)
        hi=np.ceil(np.maximum(a,b)-0.5).astype(np.int32).clip(0,h)
        v=np.flatnonzero(hi>lo)
        if not v.size: continue
        lens=hi[v]-lo[v]; j=np.repeat(v,lens)
        row=np.arange(len(j))+np.repeat(lo[v]-(np.cumsum(lens)-lens),lens)
        col=np.ceil(x[j]+(row+0.5-a[j])/(b[j]-a[j])*(x[j+1]-x[j])-0.5).astype('i')
        yield row,col.clip(0,w)


def interior(geometry,d):
    # Pair edge crossings within the same scan line, including interior rings.
    stride=360*d+1
    edges=[y.astype(np.int64)*stride+x for y,x in crossings(geometry,d)]
    if not edges:return []
    paired=np.sort(np.concatenate(edges)).reshape(-1,2)
    rows,xs=np.divmod(paired,stride)
    assert np.array_equal(rows[:,0],rows[:,1])
    return [(y,x0,x1) for y,(x0,x1) in zip(rows[:,0],xs) if x0<x1]


def watermask(name,density):
    w=360*density;h=w//2
    mask=np.zeros((h,w),np.uint8)
    for row,col in crossings(rings(name),density):
        keep=(col<w)&(col>=0)
        np.bitwise_xor.at(mask,(row[keep],col[keep]),1)
    np.bitwise_xor.accumulate(mask,axis=1,out=mask)
    return mask

def surface():
    d=48
    earth=watermask('land',d)
    # Preserve island holes within each feature, then union different features.
    # Whole-layer XOR had cancelled named bays that overlap their parent lake.
    lakes=np.zeros_like(earth)
    for geom in shapes('lakes'):
        for y,a,b in interior(geom,d):
            lakes[y,a:b]+=1
    # Keep the changed runs for replay of pre-fix tickets only. The pinned
    # data have no overlap outside ordinary land or in either polar ice mask.
    lake_fix=[]
    w=earth.shape[1]
    for y,row in enumerate(lakes):
        mask=(row>0)&(row%2==0)
        assert np.all(earth[y,mask]==1)
        for a,b in np.flatnonzero(np.diff(np.r_[False,mask,False])).reshape(-1,2):
            lake_fix.append([int(y*w+a),int(y*w+b)])
    earth[lakes!=0]=2
    del lakes
    south=earth[150*d:]
    south[south==1]=3
    glaciers=watermask('glaciated_areas',d)
    ice=earth[:30*d]
    ice[(glaciers[:30*d]>0)&(ice==1)]=3
    del glaciers
    shelf=watermask('antarctic_ice_shelves_polys',d)
    earth[shelf!=0]=3
    assert all(np.all(earth.ravel()[a:b]==2) for a,b in lake_fix)
    return earth,lake_fix

def local_names(grid, data, d, islands):
    # Apply corrections to source polygons only. Do not change the surface.
    refs = {row[1]: i for i,row in enumerate(data)}
    for key, (zh, parent, _, _) in labels.LOCAL.items():
        refs[key] = len(data)
        data.append([zh, key, '', parent])
    def apply(code, key, geometry):
        for y,a,b in interior(geometry,d):
            cells = grid[y,a:b]
            cells[cells == refs[code]] = refs[key]
    for code, key, ring in islands:
        apply(code,key,[ring])
    layer = 'admin_1_states_provinces'
    seen = set()
    for f,geom in zip(attrs(layer,{'name','adm0_a3'}),shapes(layer)):
        src = (f['adm0_a3'],f['name'])
        if src in labels.AREA_KEYS:
            seen.add(src)
            apply(src[0],labels.AREA_KEYS[src],geom)
    assert seen == labels.AREA_KEYS.keys()


def island_labels(grid, data, d):
    # Cartographic label areas can end inland or spill over a strait.
    # The bounds select an existing island ring in the pinned archive.
    # Only cells whose centres are inside that ring receive its name.
    wanted={'TWN':('台湾岛',120.05,122.01,21.90,25.29),
            'CHN':('海南岛',108.62,111.03,18.17,20.16),
            'RUS':('萨哈林岛（库页岛）',141.64,144.76,45.90,54.43)}
    ids={row[0]:i for i,row in enumerate(data)}
    layer='admin_0_countries'
    for f,geom in zip(attrs(layer,{'adm0_a3'}),shapes(layer)):
        code=f['adm0_a3']
        if code not in wanted:continue
        label,*bbox=wanted[code]
        idx=ids[label]
        pieces=[]
        for ring in geom:
            bounds=[v for axis in zip(*ring) for v in (min(axis),max(axis))]
            if all(abs(a-b)<.01 for a,b in zip(bounds,bbox)):pieces.append(ring)
        assert len(pieces)==1, label
        grid[grid==idx]=0
        for y,a,b in interior(pieces,d):grid[y,a:b]=idx


def regions(name, d=48):
    # Old 12-per-degree cells still feed the biome, kangaroo and Caspian
    # rules. Only the descriptive layer follows the fine surface grid.
    from PIL import ImageDraw
    old=12
    im=Image.new('I',(360*old,180*old))
    draw=ImageDraw.Draw(im)
    data=[['','']]
    order=[]; polygons=[]; islands=[]
    fields={'name','name_zh','featurecla','adm0_a3','subregion'}
    for feat,geom in zip(attrs(name,fields),shapes(name)):
        if feat['featurecla'] in ('Continent','Dragons-be-here','generic'):continue
        data.append(labels.primary(feat))
        idx=len(data)-1
        size=0
        for r in geom:
            t=np.array(r)
            a=np.sum((t[1:,0]-t[:-1,0])*(t[1:,1]+t[:-1,1]))
            size+=a
            if a>0:
                order.append((a,idx,r))
                # Identify only the matching components of this pinned
                # source. Never treat the rectangular extents as land.
                if name=='admin_0_countries':
                    code=feat['adm0_a3']
                    x,y=t.min(axis=0); X,Y=t.max(axis=0)
                    if code=='JPN' and 123.4<x<X<124.6 and 25.6<y<Y<26.1:
                        islands.append((code,'diaoyu',r))
                    if code=='CHN' and 111<x<X<113 and 15.5<y<Y<17.1:
                        islands.append((code,'xisha',r))
        polygons.append((size,idx,geom))
    for _,idx,r in sorted(order,key=lambda t:-t[0]):
        draw.polygon([((x+180)*old,(90-y)*old) for x,y in r],idx)
    previous=np.asarray(im)
    # Fill at the same cell centres as land and water. The even/odd test
    # includes holes, so a surrounding polygon cannot paint over an enclave.
    grid=np.zeros((180*d,360*d),np.uint16)
    for _,idx,geom in sorted(polygons,key=lambda t:-t[0]):
        for y,a,b in interior(geom,d):grid[y,a:b]=idx
    if name=='admin_0_countries':
        local_names(grid,data,d,islands)
    if name=='geography_regions_polys':
        island_labels(grid,data,d)
    if name=='geography_marine_polys':
        # Preserve the salt-lake mask. An existing sea cell cannot
        # become an inland lake, even where the two coastlines differ.
        salt=next(i for i,r in enumerate(data) if r[0]=='里海')
        assert d%old==0
        for i,row in enumerate(grid):
            coarse=np.repeat(previous[i//(d//old)],d//old)
            keep=(coarse==salt)|(row==salt)
            row[keep]=coarse[keep]
        return [pack(grid),data]
    return [pack(grid),data,pack(previous)]


def named_areas(d=48):
    """Large first-order divisions, plus a few named cores on a separate overlay."""
    grid=np.zeros((180*d,360*d),np.uint16)
    names=[['','']]
    fields={'name','name_zh','adm0_a3','type_en','region'}
    groups={}
    km2=(111.2/d)**2*np.cos(np.deg2rad(90-(np.arange(180*d)+.5)/d))
    for f,geom in zip(attrs('admin_1_states_provinces',fields),shapes('admin_1_states_provinces')):
        label=labels.province(f)
        if not label:continue
        groups.setdefault((label,f['adm0_a3']),[]).extend(interior(geom,d))
    for (label,code),spans in groups.items():
        if sum(km2[y]*(b-a) for y,a,b in spans)<6000:continue
        for y,a,b in spans:grid[y,a:b]=len(names)
        names.append([label,code])
    # A third field names a landform. Never change the existing terrain type.
    for code,region,ring in labels.CORES:
        ids={}
        for y,a,b in interior([ring+[ring[0]]],d):
            for x in range(a,b):
                idx=grid[y,x]
                entry=names[idx]
                if entry[1] and entry[1]!=code:continue
                if idx not in ids:
                    ids[idx]=len(names)
                    names.append([entry[0],code,region])
                grid[y,x]=ids[idx]
    return [pack(grid),names]


def water_labels(d=48):
    """Name lake and shelf cells at the surface resolution, preserving island holes."""
    grid=np.zeros((180*d,360*d),np.uint16)
    names=[['','']]
    for layer in ['lakes','antarctic_ice_shelves_polys']:
        for f,geom in zip(attrs(layer,{'name','name_zh','featurecla'}),shapes(layer)):
            if layer=='lakes':
                name=labels.lake_name(f)
                if not name:continue
                kind='水库' if f['featurecla']=='Reservoir' else '湖泊'
            else:
                name=labels.SHELVES.get(f['name'].removesuffix(' Ice Shelf'))
                if not name:continue
                name+='冰架'
                kind='冰架'
            for y,a,b in interior(geom,d):grid[y,a:b]=len(names)
            names.append([name,kind])
    return [pack(grid),names]


def build():
    earth,lake_fix=surface()
    data={'sea':regions('geography_marine_polys'),'geo':regions('geography_regions_polys'),
          'places':regions('admin_0_countries'),'areas':named_areas(),'waters':water_labels(),
          'surface':pack(earth),'people':pack(settlement()),'lakeFix':lake_fix}
    if __package__:
        from .build_english import preserve_labels
    else:
        from build_english import preserve_labels
    preserve_labels(data)
    js='// Generated with tools/build_atlas.py. Natural Earth and JRC GHSL, see DATA.md.\nconst GEO_DATA = '+json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';\n'
    Path('src/atlas.js').write_text(js,encoding='utf8',newline='\n')

SOURCES={
    "admin_1_states_provinces": "https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_admin_1_states_provinces.zip",
    "land": "https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_land.zip",
    "lakes": "https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_lakes.zip",
    "antarctic_ice_shelves_polys": "https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_antarctic_ice_shelves_polys.zip",
    "glaciated_areas": "https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_glaciated_areas.zip",
    "geography_marine_polys": "https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_geography_marine_polys.zip",
    "geography_regions_polys": "https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_geography_regions_polys.zip",
    "admin_0_countries": "https://naturalearth.s3.amazonaws.com/10m_cultural/ne_10m_admin_0_countries.zip",
    "settlement": "https://jeodpp.jrc.ec.europa.eu/ftp/jrc-opendata/GHSL/GHS_SMOD_GLOBE_R2023A/GHS_SMOD_E2020_GLOBE_R2023A_54009_1000/V1-0/GHS_SMOD_E2020_GLOBE_R2023A_54009_1000_V1_0.zip"
}
SHA256={
    "admin_1_states_provinces": "efc59726337323058f9446210adc96673179cd344e053666ee3d28cb58ba2b05",
    "admin_0_countries": "ce1ac7036499a0edd641fbc093cd209a98f96a49d2eca8480aaacad35138a7f6",
    "antarctic_ice_shelves_polys": "1d421d2487e2721a6e0aee8187e008c9bd8f0adbf4a5297b8503f7bf3c30b04d",
    "geography_marine_polys": "a2d3395904c41e718e02c3ec5bc988712164c524c236fad32d95d282ca303b2a",
    "geography_regions_polys": "cb7b9db200284ed1551f20eacc7f3333e9b5f311c19f7cb2670694529f688682",
    "glaciated_areas": "de6ff396ab7eee8cbe2146030cc29278ef67c468e5675c748b1372e241ecbbff",
    "lakes": "0803a06f9c3cb4671d89b68c48b142aad9366ba40f665245e12a913fbc61722a",
    "land": "e547d749445eaa0964aba76738090ec88f5e63c4585122170f98c67a7ea922dc",
    "settlement": "a3e1f2b2e8fd8ae60556a208bf99bea0dafc9eec6780a0328e377773d8171d5e"
}
if __name__=='__main__':
    import urllib.request
    Path('raw').mkdir(exist_ok=True)
    for k,url in SOURCES.items():
        target=Path('raw')/(k+'.zip')
        if not target.exists():
            with urllib.request.urlopen(url,timeout=120) as resp:raw=resp.read(45_000_001)
            if hashlib.sha256(raw).hexdigest()!=SHA256[k]:raise RuntimeError('Check data version: '+k)
            target.write_bytes(raw)
        if hashlib.sha256(target.read_bytes()).hexdigest()!=SHA256[k]:raise RuntimeError('Unexpected input: '+k)
    build()
