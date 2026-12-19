import math
# проекция «Ленд-лиз»: Меркатор, окно долгот −100…300° (400°): Атлантика и Тихий океан без разрыва;
# восток Америки (−100…−60) есть на карте дважды — слева и справа (камера никогда не показывает обе копии).
# Ширина карты 1000 единиц = 400°.
LON0, LON1, LAT0, LAT1 = -100.0, 300.0, -45.0, 80.0
MAP_W = 1000
KS = MAP_W / math.radians(LON1 - LON0)
CLON = (LON0 + LON1) / 2
def mer(lat): return math.asinh(math.tan(math.radians(lat)))
CLAT = math.degrees(math.atan(math.sinh((mer(LAT0) + mer(LAT1)) / 2)))
MAP_H = KS * (mer(LAT1) - mer(LAT0))
def proj(lon, lat):
    return (MAP_W/2 + KS*math.radians(lon-CLON), MAP_H/2 - KS*(mer(lat)-mer(CLAT)))
def tile_xy(lon, lat, z):
    n = 2**z
    return (lon+180)/360*n, (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
# растры: весь мир (z4), Иран — Кавказ (z6, горы на пути к Каспию)
RBOX = {'ov': (LON0, LON1, LAT0, LAT1, 4), 'ir': (38.0, 62.0, 24.0, 44.0, 6)}
if __name__ == '__main__':
    print('KS', KS, 'CLON', CLON, 'CLAT', CLAT, 'MAP_H', MAP_H)
    for nm,(lo0,lo1,la0,la1,z) in RBOX.items():
        x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
        print(nm,z,int(x0),int(x1),int(y0),int(y1),'n',(int(x1)-int(x0)+1)*(int(y1)-int(y0)+1))
