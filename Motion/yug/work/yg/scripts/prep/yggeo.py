import math
# проекция «Юга» — та же, что в «Дороге на Москву»: 1000 единиц на 19,5–41,5° в. д.; обзор 8–50° в. д., 40,2–60,5° с. ш.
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
 'uw': (22.0, 31.7, 47.0, 52.4, 9, 8, 6.0, 'ov'), 'ue': (31.2, 41.8, 43.95, 52.1, 9, 8, 6.0, 'ov'), 'cr': (32.2, 37.6, 44.2, 46.45, 10, 16, 5.5, 'ue'), 'kh': (35.0, 38.2, 48.4, 50.4, 10, 16, 6.0, 'ue'),
 'db': (24.5, 26.4, 49.8, 51.0, 11, 26, 5.0, 'uw'), 'ki': (29.5, 31.3, 49.95, 50.9, 11, 26, 5.0, 'uw'), 'um': (30.0, 31.3, 48.3, 49.0, 11, 28, 5.0, 'uw'), 'od': (29.9, 31.6, 46.05, 47.0, 11, 26, 5.0, 'ov'),
 'zp': (34.83, 35.4, 47.68, 48.0, 12, 70, 5.0, 'ue'), 'pk': (33.2, 34.5, 45.55, 46.4, 11, 28, 6.0, 'cr'), 'sv': (33.32, 34.0, 44.38, 44.86, 12, 62, 4.5, 'cr'), 'ke': (35.0, 36.9, 44.85, 45.65, 11, 26, 5.0, 'cr'), 'ro': (38.7, 40.5, 46.85, 47.75, 11, 26, 5.0, 'ue'),
}
if __name__ == '__main__':
    for lo0,lo1,la0,la1,z in [OV]+[b[:5] for b in BOX.values()]:
        x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
        for x in range(int(x0),int(x1)+1):
            for y in range(int(y0),int(y1)+1): print(z,x,y)
