import math
# проекция карты «Mexican–American War»: Меркатор, d3.geoMercator-совместимая: x = MAP_W/2 + KS·rad(lon−CLON), y = MAP_H/2 − KS·(mer(lat) − mer(CLAT))
# карта: lon −128…−64, lat 12…52
LON0, LON1, LAT0, LAT1 = -128.0, -64.0, 12.0, 52.0
MAP_W = 1000.0
def mer(lat): return math.asinh(math.tan(math.radians(lat)))
CLON = (LON0 + LON1) / 2
KS = MAP_W / math.radians(LON1 - LON0)
MC = (mer(LAT0) + mer(LAT1)) / 2
CLAT = math.degrees(math.atan(math.sinh(MC)))
MAP_H = KS * (mer(LAT1) - mer(LAT0))
def proj(lon, lat):
    return (MAP_W/2 + KS*math.radians(lon-CLON), MAP_H/2 - KS*(mer(lat)-mer(CLAT)))
def unproj(x, y):
    lon = CLON + math.degrees((x-MAP_W/2)/KS)
    lat = math.degrees(math.atan(math.sinh(mer(CLAT) - (y-MAP_H/2)/KS)))
    return lon, lat
def tile_xy(lon, lat, z):
    n = 2**z
    return (lon+180)/360*n, (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
if __name__ == '__main__':
    print('KS', KS, 'CLON', CLON, 'CLAT', CLAT, 'MAP_H', MAP_H)
    for nm, (lo, la) in dict(mexico_city=(-99.13,19.43), santa_fe=(-105.94,35.69), la=(-118.24,34.05), veracruz=(-96.13,19.18), dc=(-77.04,38.9), monterrey=(-100.31,25.67)).items():
        print(nm, [round(v,1) for v in proj(lo, la)])
