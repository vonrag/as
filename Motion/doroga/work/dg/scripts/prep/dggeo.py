import math
# проекция карты «Дорога на Москву» — та же, что в роликах про Смоленск, Вязьму, Подольск и Тулу: 1000 единиц на 19,5–41,5° в. д.; обзор шире — 8–48° в. д., 43,5–62° с. ш.
LON0, LON1, LAT0, LAT1 = 19.5, 41.5, 46.0, 61.0
MAP_W = 1000
KS = MAP_W / math.radians(LON1 - LON0)
CLON = (LON0 + LON1) / 2
def mer(lat): return math.asinh(math.tan(math.radians(lat)))
CLAT = math.degrees(math.atan(math.sinh((mer(LAT0) + mer(LAT1)) / 2)))
MAP_H = KS * (mer(LAT1) - mer(LAT0))
def proj(lon, lat): return (MAP_W/2 + KS*math.radians(lon-CLON), MAP_H/2 - KS*(mer(lat)-mer(CLAT)))
def tile_xy(lon, lat, z):
    n = 2**z
    return (lon+180)/360*n, (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
OV = (8.0, 48.0, 43.5, 62.0, 7)
# имя: (lon0, lon1, lat0, lat1, zoom, точек на единицу, усиление, родитель)
BOX = {
 'mw': (22.3, 31.126, 51.2, 56.4, 9, 8, 6.0, 'ov'), 'me': (30.95, 39.8, 52.2, 57.3, 9, 9, 6.0, 'ov'), 'kv': (29.0, 36.5, 48.4, 51.31, 8, 6, 7.0, 'ov'),
 'br': (23.3, 24.1, 51.9, 52.3, 11, 28, 5.0, 'mw'), 'mg': (29.95, 30.75, 53.7, 54.1, 11, 30, 5.0, 'mw'), 'sm': (31.2, 33.7, 54.3, 55.35, 11, 28, 5.0, 'me'), 'vz': (33.6, 35.45, 54.55, 55.65, 11, 26, 5.0, 'me'),
 'mo': (35.4, 38.6, 54.66, 56.95, 11, 26, 5.0, 'me'), 'tu': (36.9, 38.6, 53.8, 54.7, 11, 28, 5.0, 'me'), 'il': (35.95, 36.42, 54.88, 55.07, 12, 90, 5.0, 'mo'), 'mc': (37.3, 37.95, 55.6, 55.92, 12, 80, 5.0, 'mo'), 'ts': (37.42, 37.82, 54.05, 54.32, 12, 80, 5.0, 'tu'),
}
if __name__ == '__main__':
    for lo0,lo1,la0,la1,z in [OV]+[b[:5] for b in BOX.values()]:
        x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
        for x in range(int(x0),int(x1)+1):
            for y in range(int(y0),int(y1)+1): print(z,x,y)
