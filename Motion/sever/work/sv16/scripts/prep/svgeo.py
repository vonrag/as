import math
# проекция «Севера»: масштаб тот же, что у «Юга» (1000 единиц на 19,5–41,5° в. д.), центр севернее; обзор 3–50° в. д., 46–66,5° с. ш.
LON0, LON1, LAT0, LAT1 = 19.5, 41.5, 52.0, 64.0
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
OV = (3.0, 50.0, 46.0, 66.5, 7)
# имя: (lon0, lon1, lat0, lat1, zoom, точек на единицу, усиление, родитель)
BOX = {
 'ba': (20.3, 29.3, 54.2, 60.1, 9, 8, 7.0, 'ov'), 'ln': (27.4, 37.0, 57.0, 62.2, 9, 8, 7.0, 'ov'),
 'rs': (22.4, 24.2, 55.05, 55.75, 11, 26, 6.0, 'ba'), 'dv': (25.7, 27.4, 55.5, 56.25, 11, 26, 6.0, 'ba'), 'lp': (20.6, 21.9, 56.2, 56.85, 11, 28, 6.0, 'ba'), 'ps': (27.5, 29.25, 57.0, 58.15, 11, 22, 6.0, 'ba'),
 'sa': (21.5, 24.1, 57.75, 59.3, 10, 16, 6.0, 'ba'), 'tl': (24.2, 26.6, 59.15, 60.05, 10, 16, 6.0, 'ba'), 'hk': (22.5, 23.9, 59.65, 60.08, 11, 28, 5.0, 'ba'),
 'lg': (27.6, 30.9, 58.3, 59.95, 10, 16, 6.5, 'ln'), 'so': (29.6, 32.9, 57.5, 58.85, 10, 16, 6.5, 'ln'), 'tk': (31.2, 35.4, 59.0, 61.2, 10, 14, 6.0, 'ln'), 'le': (29.3, 31.4, 59.5, 60.3, 11, 26, 5.5, 'ln'),
 'lc': (29.85, 30.65, 59.66, 60.06, 12, 60, 5.0, 'le'),
}
if __name__ == '__main__':
    import sys
    if len(sys.argv) > 1: print('CLAT', CLAT, 'MAP_H', MAP_H, 'KS', KS); sys.exit()
    for lo0,lo1,la0,la1,z in [OV]+[b[:5] for b in BOX.values()]:
        x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
        for x in range(int(x0),int(x1)+1):
            for y in range(int(y0),int(y1)+1): print(z,x,y)
