# ============================================================
# KISANLINK - INTELLIGENCE ENGINE
# Smart Farmer-Buyer Matching + Fair Price + Aggregation
# ============================================================

from itertools import combinations
from datetime import datetime


# ============================================================
# 1. FAIR PRICE ENGINE
# ============================================================

def fair_price_score(farmer_price, fair_min, fair_max, buyer_max):
    """
    Gives a price score from 0-100.

    Best score:
        Farmer price is inside the fair-price range.

    Lower score:
        Price is below or above the fair range.

    Zero:
        Farmer price is above the buyer's maximum.
    """

    # Buyer cannot afford farmer's price
    if farmer_price > buyer_max:
        return 0

    # Ideal fair-price range
    if fair_min <= farmer_price <= fair_max:
        return 100

    # Farmer is asking too little
    # We don't want the system to encourage farmers
    # to underprice their produce.
    if farmer_price < fair_min:
        difference = fair_min - farmer_price
        score = 100 - (difference / fair_min * 100)
        return round(max(score, 0), 2)

    # Farmer price is above fair range but still
    # within buyer's budget
    difference = farmer_price - fair_max
    available_range = buyer_max - fair_max

    if available_range <= 0:
        return 0

    score = 100 - (difference / available_range * 50)

    return round(max(score, 0), 2)


def price_status(farmer_price, fair_min, fair_max, buyer_max):
    """
    Explains whether the farmer's price is fair,
    low or high.
    """

    if farmer_price > buyer_max:
        return "NOT AFFORDABLE"

    if farmer_price < fair_min:
        return "BELOW FAIR RANGE"

    if farmer_price <= fair_max:
        return "FAIR"

    return "ABOVE FAIR RANGE"


# ============================================================
# 2. DISTANCE SCORE
# ============================================================

def distance_score(distance_km):
    """
    Gives a score based on distance between
    farmer and buyer/collection center.
    """

    if distance_km <= 10:
        return 100
    elif distance_km <= 30:
        return 85
    elif distance_km <= 60:
        return 70
    elif distance_km <= 100:
        return 50
    else:
        return 30


# ============================================================
# 3. QUANTITY SCORE
# ============================================================

def quantity_score(farmer_quantity, required_quantity):
    """
    Measures how much of the buyer's requirement
    this farmer can fulfill.

    Score is capped at 100.
    """

    if required_quantity <= 0:
        return 0

    score = (farmer_quantity / required_quantity) * 100

    return round(min(score, 100), 2)


# ============================================================
# 4. QUALITY SCORE
# ============================================================

def quality_score(farmer_quality, required_quality):
    """
    Quality compatibility.

    A = highest
    B = acceptable
    C = lower
    """

    quality_rank = {
        "A": 3,
        "B": 2,
        "C": 1
    }

    farmer_quality = farmer_quality.upper()
    required_quality = required_quality.upper()

    farmer_rank = quality_rank.get(farmer_quality, 0)
    required_rank = quality_rank.get(required_quality, 0)

    if farmer_rank >= required_rank:
        return 100

    if farmer_rank == required_rank - 1:
        return 50

    return 0


# ============================================================
# 5. AVAILABILITY SCORE
# ============================================================

def availability_score(farmer_date, buyer_date):
    """
    Checks whether farmer can supply by the
    buyer's required date.
    """

    try:
        farmer_date = datetime.strptime(
            farmer_date, "%Y-%m-%d"
        )

        buyer_date = datetime.strptime(
            buyer_date, "%Y-%m-%d"
        )

        if farmer_date <= buyer_date:
            return 100

        return 0

    except ValueError:
        return 0


# ============================================================
# 6. INDIVIDUAL FARMER MATCH SCORE
# ============================================================

def calculate_match_score(farmer, buyer):
    """
    Calculates the overall suitability of one farmer.

    Weights:

        Price       = 35%
        Distance    = 25%
        Quantity    = 20%
        Quality     = 10%
        Availability= 10%
    """

    # -------------------------------
    # HARD FILTERS
    # -------------------------------

    # Wrong crop
    if farmer["crop"].lower() != buyer["crop"].lower():
        return {
            "eligible": False,
            "reason": "Wrong crop"
        }

    # Price too high
    if farmer["price"] > buyer["max_price"]:
        return {
            "eligible": False,
            "reason": "Price exceeds buyer budget"
        }

    # Quality doesn't meet requirement
    if quality_score(
        farmer["quality"],
        buyer["quality"]
    ) == 0:
        return {
            "eligible": False,
            "reason": "Quality requirement not met"
        }

    # Farmer cannot supply on time
    if availability_score(
        farmer["available_date"],
        buyer["delivery_date"]
    ) == 0:
        return {
            "eligible": False,
            "reason": "Not available by delivery date"
        }

    # -------------------------------
    # FAIR PRICE REFERENCE
    # -------------------------------

    fair_min = buyer["fair_price_min"]
    fair_max = buyer["fair_price_max"]

    # -------------------------------
    # CALCULATE INDIVIDUAL SCORES
    # -------------------------------

    p_score = fair_price_score(
        farmer["price"],
        fair_min,
        fair_max,
        buyer["max_price"]
    )

    d_score = distance_score(
        farmer["distance_km"]
    )

    q_score = quantity_score(
        farmer["quantity"],
        buyer["quantity"]
    )

    qual_score = quality_score(
        farmer["quality"],
        buyer["quality"]
    )

    avail_score = availability_score(
        farmer["available_date"],
        buyer["delivery_date"]
    )

    # -------------------------------
    # WEIGHTED FINAL SCORE
    # -------------------------------

    final_score = (
        p_score * 0.35 +
        d_score * 0.25 +
        q_score * 0.20 +
        qual_score * 0.10 +
        avail_score * 0.10
    )

    return {
        "eligible": True,
        "farmer_id": farmer["id"],
        "farmer_name": farmer["name"],
        "price_score": p_score,
        "distance_score": d_score,
        "quantity_score": q_score,
        "quality_score": qual_score,
        "availability_score": avail_score,
        "match_score": round(final_score, 2),
        "price_status": price_status(
            farmer["price"],
            fair_min,
            fair_max,
            buyer["max_price"]
        )
    }


# ============================================================
# 7. RANK FARMERS
# ============================================================

def rank_farmers(farmers, buyer):
    """
    Filters eligible farmers and ranks them
    from best to worst.
    """

    results = []

    for farmer in farmers:

        result = calculate_match_score(
            farmer,
            buyer
        )

        if result["eligible"]:
            results.append(result)

    # Highest score first
    results.sort(
        key=lambda x: x["match_score"],
        reverse=True
    )

    return results


# ============================================================
# 8. FIND BEST FARMER COMBINATION
# ============================================================

def find_best_combination(farmers, buyer):
    """
    Finds a group of farmers capable of satisfying
    the buyer's total quantity requirement.

    For a small hackathon dataset, we test combinations.
    """

    eligible = []

    for farmer in farmers:

        result = calculate_match_score(
            farmer,
            buyer
        )

        if result["eligible"]:
            eligible.append(
                (farmer, result)
            )

    if not eligible:
        return {
            "status": "NO_MATCH",
            "message": "No eligible farmers found."
        }

    best_combination = None
    best_score = -1

    # ------------------------------------------------
    # Try combinations of farmers
    # ------------------------------------------------

    # We limit exhaustive combinations to 12 farmers.
    # This is more than enough for our hackathon demo.
    if len(eligible) <= 12:

        for r in range(1, len(eligible) + 1):

            for combination in combinations(
                eligible,
                r
            ):

                total_quantity = sum(
                    farmer["quantity"]
                    for farmer, result in combination
                )

                # Combination must fulfill requirement
                if total_quantity < buyer["quantity"]:
                    continue

                average_score = sum(
                    result["match_score"]
                    for farmer, result in combination
                ) / len(combination)

                # Penalize excessive extra quantity
                excess = (
                    total_quantity -
                    buyer["quantity"]
                )

                excess_ratio = (
                    excess / buyer["quantity"]
                )

                adjusted_score = (
                    average_score -
                    (excess_ratio * 10)
                )

                if adjusted_score > best_score:
                    best_score = adjusted_score
                    best_combination = combination

    # ------------------------------------------------
    # Fallback for larger datasets
    # ------------------------------------------------

    else:

        ranked = sorted(
            eligible,
            key=lambda x: x[1]["match_score"],
            reverse=True
        )

        selected = []
        total_quantity = 0

        for farmer, result in ranked:

            selected.append(
                (farmer, result)
            )

            total_quantity += farmer["quantity"]

            if total_quantity >= buyer["quantity"]:
                break

        best_combination = selected

    # ------------------------------------------------
    # No combination found
    # ------------------------------------------------

    if not best_combination:
        return {
            "status": "INSUFFICIENT_SUPPLY",
            "message": "Eligible farmers do not have enough total supply."
        }

    # ------------------------------------------------
    # Prepare final result
    # ------------------------------------------------

    selected_farmers = []

    total_quantity = 0
    total_value = 0
    total_distance = 0

    for farmer, result in best_combination:

        selected_farmers.append({
            "farmer_id": farmer["id"],
            "farmer_name": farmer["name"],
            "quantity": farmer["quantity"],
            "price": farmer["price"],
            "distance_km": farmer["distance_km"],
            "match_score": result["match_score"]
        })

        total_quantity += farmer["quantity"]

        total_value += (
            farmer["quantity"] *
            farmer["price"]
        )

        total_distance += farmer["distance_km"]

    average_price = (
        total_value / total_quantity
    )

    average_score = (
        sum(
            farmer["match_score"]
            for farmer in [
                calculate_match_score(f, buyer)
                for f, r in best_combination
            ]
        ) / len(best_combination)
    )

    return {
        "status": "MATCH_FOUND",
        "selected_farmers": selected_farmers,
        "total_quantity": total_quantity,
        "required_quantity": buyer["quantity"],
        "surplus_quantity": (
            total_quantity -
            buyer["quantity"]
        ),
        "average_price": round(
            average_price,
            2
        ),
        "average_distance_km": round(
            total_distance /
            len(best_combination),
            2
        ),
        "overall_match_score": round(
            average_score,
            2
        ),
        "fair_price_range": (
            buyer["fair_price_min"],
            buyer["fair_price_max"]
        )
    }


# ============================================================
# 9. COMPLETE RECOMMENDATION
# ============================================================

def get_recommendation(buyer, farmers):
    """
    Main function.

    This is the function that the backend
    will eventually call.
    """

    ranked_farmers = rank_farmers(
        farmers,
        buyer
    )

    combination = find_best_combination(
        farmers,
        buyer
    )

    return {
        "buyer_requirement": buyer,
        "ranked_farmers": ranked_farmers,
        "recommendation": combination
    }


# ============================================================
# 10. DEMO DATA
# ============================================================

buyer = {

    "crop": "Tomato",

    "quantity": 1000,

    "max_price": 28,

    "quality": "A",

    "delivery_date": "2026-08-30",

    # DEMO / REFERENCE DATA
    # Not live market prices.
    "fair_price_min": 24,
    "fair_price_max": 27
}


farmers = [

    {
        "id": 1,
        "name": "Ravi",
        "crop": "Tomato",
        "quantity": 500,
        "price": 26,
        "quality": "A",
        "distance_km": 10,
        "available_date": "2026-08-29"
    },

    {
        "id": 2,
        "name": "Suresh",
        "crop": "Tomato",
        "quantity": 700,
        "price": 24,
        "quality": "A",
        "distance_km": 40,
        "available_date": "2026-08-29"
    },

    {
        "id": 3,
        "name": "Lakshmi",
        "crop": "Tomato",
        "quantity": 600,
        "price": 21,
        "quality": "A",
        "distance_km": 100,
        "available_date": "2026-08-29"
    },

    {
        "id": 4,
        "name": "Anil",
        "crop": "Tomato",
        "quantity": 800,
        "price": 25,
        "quality": "A",
        "distance_km": 25,
        "available_date": "2026-08-29"
    },

    {
        "id": 5,
        "name": "Meena",
        "crop": "Tomato",
        "quantity": 300,
        "price": 27,
        "quality": "A",
        "distance_km": 15,
        "available_date": "2026-08-30"
    },

    {
        "id": 6,
        "name": "Kumar",
        "crop": "Tomato",
        "quantity": 500,
        "price": 30,
        "quality": "A",
        "distance_km": 10,
        "available_date": "2026-08-29"
    },

    {
        "id": 7,
        "name": "Priya",
        "crop": "Tomato",
        "quantity": 600,
        "price": 25,
        "quality": "B",
        "distance_km": 20,
        "available_date": "2026-08-29"
    }
]


# ============================================================
# 11. RUN DEMO
# ============================================================

if __name__ == "__main__":

    result = get_recommendation(
        buyer,
        farmers
    )

    print("\n")
    print("=" * 60)
    print("              KISANLINK INTELLIGENCE")
    print("=" * 60)

    print("\nBUYER REQUIREMENT")
    print("-" * 60)

    print(
        f"Crop: {buyer['crop']}"
    )

    print(
        f"Required quantity: {buyer['quantity']} kg"
    )

    print(
        f"Maximum price: ₹{buyer['max_price']}/kg"
    )

    print(
        f"Required quality: Grade {buyer['quality']}"
    )

    print(
        f"Fair price range: "
        f"₹{buyer['fair_price_min']}"
        f"-₹{buyer['fair_price_max']}/kg"
    )


    # ------------------------------------------------
    # RANKING
    # ------------------------------------------------

    print("\n")
    print("=" * 60)
    print("              FARMER RANKING")
    print("=" * 60)

    for index, farmer in enumerate(
        result["ranked_farmers"],
        start=1
    ):

        print(
            f"\n#{index} {farmer['farmer_name']}"
        )

        print(
            f"  Match Score: "
            f"{farmer['match_score']}/100"
        )

        print(
            f"  Price Score: "
            f"{farmer['price_score']}"
        )

        print(
            f"  Distance Score: "
            f"{farmer['distance_score']}"
        )

        print(
            f"  Quantity Score: "
            f"{farmer['quantity_score']}"
        )

        print(
            f"  Quality Score: "
            f"{farmer['quality_score']}"
        )

        print(
            f"  Price Status: "
            f"{farmer['price_status']}"
        )


    # ------------------------------------------------
    # FINAL RECOMMENDATION
    # ------------------------------------------------

    recommendation = result["recommendation"]

    print("\n")
    print("=" * 60)
    print("             FINAL RECOMMENDATION")
    print("=" * 60)

    print(
        f"\nStatus: "
        f"{recommendation['status']}"
    )

    if recommendation["status"] == "MATCH_FOUND":

        print("\nSelected Farmers:")

        for farmer in recommendation[
            "selected_farmers"
        ]:

            print(
                f"  {farmer['farmer_name']} "
                f"→ {farmer['quantity']} kg "
                f"→ ₹{farmer['price']}/kg "
                f"→ Score {farmer['match_score']}"
            )

        print(
            f"\nTotal supply: "
            f"{recommendation['total_quantity']} kg"
        )

        print(
            f"Buyer requirement: "
            f"{recommendation['required_quantity']} kg"
        )

        print(
            f"Surplus: "
            f"{recommendation['surplus_quantity']} kg"
        )

        print(
            f"Average farmer price: "
            f"₹{recommendation['average_price']}/kg"
        )

        print(
            f"Average distance: "
            f"{recommendation['average_distance_km']} km"
        )

        print(
            f"Overall match score: "
            f"{recommendation['overall_match_score']}/100"
        )

        print(
            f"Fair price range: "
            f"₹{recommendation['fair_price_range'][0]}"
            f"-₹{recommendation['fair_price_range'][1]}/kg"
        )

    print("\n")
    print("=" * 60)
    print("                 END")
    print("=" * 60)