"""import math


def calculer_angle(a, b, o):
    if not (a and b and o):
        return 0

    v1 = (a[0] - o[0], a[1] - o[1])
    v2 = (b[0] - o[0], b[1] - o[1])

    prod = v1[0]*v2[0] + v1[1]*v2[1]

    norme_A = math.sqrt(v1[0]**2 + v1[1]**2)
    norme_B = math.sqrt(v2[0]**2 + v2[1]**2)

    if norme_A == 0 or norme_B == 0:
        return 0

    cos_theta = prod / (norme_A * norme_B)
    cos_theta = max(-1, min(1, cos_theta))

    return math.degrees(math.acos(cos_theta))


def get_knee_angle(landmarks):
  
    landmarks attendu :
    {
      "hip": [x,y],
      "knee": [x,y],
      "ankle": [x,y]
    }

    a = landmarks.get("hip")
    o = landmarks.get("knee")
    b = landmarks.get("ankle")

    return calculer_angle(a, b, o)"""