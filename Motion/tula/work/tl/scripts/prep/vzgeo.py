import math
# проекция карты «Тула 1941» (та же, что у «Вяземского котла» и «Подольских курсантов»): Меркатор, окно lon 19.5–41.5, lat 46–61; ширина карты 1000 единиц
LON0, LON1, LAT0, LAT1 = 19.5, 41.5, 46.0, 61.0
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
# растры: обзор (z7), Мценск — Тула — Москва (z9), Тула — Кашира — Серпухов (z11), Тула и окрестности (z12)
RBOX = {'ov': (LON0, LON1, LAT0, LAT1, 7), 'mid': (33.9, 40.0, 52.6, 56.4, 9), 'sm': (36.35, 38.95, 53.75, 55.1, 11), 'il': (37.3, 37.95, 54.02, 54.44, 12)}
if __name__ == '__main__':
    print('KS', KS, 'CLON', CLON, 'CLAT', CLAT, 'MAP_H', MAP_H)
    for nm,(lo0,lo1,la0,la1,z) in RBOX.items():
        x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
        print(nm,z,int(x0),int(x1),int(y0),int(y1),'n',(int(x1)-int(x0)+1)*(int(y1)-int(y0)+1))
