import math
# проекция карты «Дивизия Панфилова» (взята из «Дороги на Москву») — та же, что в роликах про Смоленск, Вязьму, Подольск и Тулу: 1000 единиц на 19,5–41,5° в. д.; обзор шире — 8–48° в. д., 43,5–62° с. ш.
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
BOX = {   # ov, me, mo, mc готовы в «Дороге на Москву»; здесь считаются vo (Болычево — Волоколамск — Чисмена), kr (Крюково) и du (Дубосеково)
 'mo': (35.4, 38.6, 54.66, 56.95, 11, 26, 5.0, 'me'), 'vo': (35.45, 36.45, 55.66, 56.22, 12, 70, 5.0, 'mo'), 'kr': (36.95, 37.4, 55.88, 56.1, 12, 80, 5.0, 'mo'), 'du': (35.9, 36.15, 55.93, 56.04, 13, 220, 5.0, 'vo'),
}
if __name__ == '__main__':
    for lo0,lo1,la0,la1,z in [b[:5] for b in BOX.values()]:
        x0,y1=tile_xy(lo0,la0,z); x1,y0=tile_xy(lo1,la1,z)
        for x in range(int(x0),int(x1)+1):
            for y in range(int(y0),int(y1)+1): print(z,x,y)
