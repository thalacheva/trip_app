class Trip < ApplicationRecord
  validates :name, presence: true, length: { maximum: 100 }
  validates :image_url, presence: true, length: { maximum: 100 },
                                        format: { with: URI.regexp, message: "is not a valid URL" }
  validates :short_description, presence: true, length: { maximum: 255 }
  validates :long_description, presence: true, length: { maximum: 500 }
  validates :rating, presence: true, inclusion: { in: 1..5, message: "must be between 1 and 5" }

  ROUTE_ATTRIBUTES = %i[start_latitude start_longitude end_latitude end_longitude].freeze

  # The route is optional: a trip has a start and an end point, or neither.
  validates :start_latitude, :end_latitude,
            numericality: { greater_than_or_equal_to: -90, less_than_or_equal_to: 90 }, allow_nil: true
  validates :start_longitude, :end_longitude,
            numericality: { greater_than_or_equal_to: -180, less_than_or_equal_to: 180 }, allow_nil: true
  validate :route_is_complete

  scope :search_by_name, -> (name) { where("name ILIKE ?", "%#{name}%") if name.present? }
  scope :with_min_rating, -> (rating) { where("rating >= ?", rating) if rating.present? }
  scope :order_by, -> (sort) {
    case sort
    when 'rating_asc' then order(rating: :asc)
    when 'rating_desc' then order(rating: :desc)
    else order(name: :asc)
    end
  }

  private

  def route_is_complete
    missing = ROUTE_ATTRIBUTES.select { |attribute| self[attribute].nil? }
    return if missing.empty? || missing.size == ROUTE_ATTRIBUTES.size

    missing.each { |attribute| errors.add(attribute, "is required when the trip has a route") }
  end
end
