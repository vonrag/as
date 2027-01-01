import math
# проекция «Харькова» — та же, что в «Дороге на Москву»: 1000 единиц на 19,5–41,5° в. д.; обзор 8–50° в. д., 40,2–60,5° с. ш.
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
OV = (8.0, 50.0, 40.2, 60.5, 7)
# имя: (lon0, lon1, lat0, lat1, zoom, точек на единицу, усиление, родитель)
BOX = {
 'ue': (31.2, 41.8, 43.95, 52.1, 9, 8, 6.0, 'ov'), 'vo': (41.0, 46.4, 47.0, 50.6, 9, 9, 6.0, 'ov'), 'kh': (34.7, 38.8, 48.0, 50.8, 10, 14, 6.0, 'ue'),
 'kb': (36.15, 37.5, 48.72, 49.75, 11, 34, 5.5, 'kh'), 'kp': (36.42, 37.0, 49.14, 49.5, 12, 76, 5.0, 'kb'),
}
if __name__ == '__main__':
    for lo0,lo1,la0,la1,z in [OV]+[b[:5] for b in BOX.values()]:
        x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
        for x in range(int(x0),int(x1)+1):
            for y in range(int(y0),int(y1)+1): print(z,x,y)
